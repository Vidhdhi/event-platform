import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../db";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["user", "vendor"]),
  businessName: z.string().min(2).optional(),
  city: z.string().min(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

function signToken(userId: string, role: string) {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET as string, {
    expiresIn: 60 * 60 * 24 * 7, // 7 days, in seconds
  });
}

// POST /auth/register
router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues.map((i) => i.message).join(", "),
    });
    return;
  }

  const { name, password, role, businessName, city } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  if (role === "vendor" && (!businessName || !city)) {
    res
      .status(400)
      .json({ message: "Vendors must provide businessName and city" });
    return;
  }

  const client = await pool.connect();
  try {
    const passwordHash = await bcrypt.hash(password, 10);

    await client.query("BEGIN");

    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, name, email, role`,
      [name, email, passwordHash, role]
    );
    const user = userResult.rows[0];

    // Vendors also get a business profile
    if (role === "vendor") {
      await client.query(
        `INSERT INTO vendors (user_id, business_name, city)
         VALUES ($1, $2, $3)`,
        [user.user_id, businessName, city]
      );
    }

    await client.query("COMMIT");

    const token = signToken(user.user_id, user.role);
    res.status(201).json({ token, user });
  } catch (err: any) {
    await client.query("ROLLBACK");
    if (err.code === "23505") {
      res.status(409).json({ message: "Email already registered" });
      return;
    }
    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  } finally {
    client.release();
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues.map((i) => i.message).join(", "),
    });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const { password } = parsed.data;

  try {
    const result = await pool.query(
      `SELECT user_id, name, email, role, password_hash
       FROM users WHERE email = $1`,
      [email]
    );
    const user = result.rows[0];

    // Same message for both cases, so attackers can't guess which emails exist
    const valid = user && (await bcrypt.compare(password, user.password_hash));
    if (!valid) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const token = signToken(user.user_id, user.role);
    res.json({
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
});

// Everything the profile page shows, including the vendor's business details
async function loadProfile(userId: string) {
  const result = await pool.query(
    `SELECT u.user_id, u.name, u.email, u.role, u.phone, u.created_at,
            v.business_name, v.city, v.description
     FROM users u
     LEFT JOIN vendors v ON v.user_id = u.user_id
     WHERE u.user_id = $1`,
    [userId]
  );
  return result.rows[0] ?? null;
}

// GET /auth/me  (any logged-in user)
router.get("/me", requireAuth, async (req, res) => {
  try {
    const profile = await loadProfile(req.user!.userId);
    if (!profile) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load profile" });
  }
});

// Empty strings clear optional text fields
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const profileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(255).optional(),
    email: z.string().trim().email("Invalid email").max(255).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d][\d\s()-]{6,29}$/, "Enter a valid phone number")
      .or(z.literal(""))
      .transform((v) => (v === "" ? null : v))
      .nullable()
      .optional(),
    businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(255).optional(),
    city: z.string().trim().min(2, "City is required").max(100).optional(),
    description: optionalText(2000),
  })
  .strict();

// PATCH /auth/me  (edit your own profile)
router.patch("/me", requireAuth, async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues.map((i) => i.message).join(", "),
    });
    return;
  }
  const p = parsed.data;
  const userId = req.user!.userId;
  const vendorFields = p.businessName !== undefined || p.city !== undefined || p.description !== undefined;

  if (vendorFields && req.user!.role !== "vendor") {
    res.status(400).json({ message: "Only vendors have business details" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(
      `UPDATE users
       SET name  = COALESCE($1, name),
           email = COALESCE($2, email),
           phone = CASE WHEN $3::boolean THEN $4 ELSE phone END
       WHERE user_id = $5`,
      [p.name ?? null, p.email?.toLowerCase() ?? null, p.phone !== undefined, p.phone ?? null, userId]
    );

    if (vendorFields) {
      await client.query(
        `UPDATE vendors
         SET business_name = COALESCE($1, business_name),
             city          = COALESCE($2, city),
             description   = CASE WHEN $3::boolean THEN $4 ELSE description END
         WHERE user_id = $5`,
        [p.businessName ?? null, p.city ?? null, p.description !== undefined, p.description ?? null, userId]
      );
    }

    await client.query("COMMIT");
    res.json(await loadProfile(userId));
  } catch (err: any) {
    await client.query("ROLLBACK");
    if (err.code === "23505") {
      res.status(409).json({ message: "That email is already used by another account" });
      return;
    }
    console.error(err);
    res.status(500).json({ message: "Failed to update profile" });
  } finally {
    client.release();
  }
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(200),
});

// POST /auth/change-password
router.post("/change-password", requireAuth, async (req, res) => {
  const parsed = passwordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues.map((i) => i.message).join(", "),
    });
    return;
  }
  const { currentPassword, newPassword } = parsed.data;

  try {
    const result = await pool.query(
      `SELECT password_hash FROM users WHERE user_id = $1`,
      [req.user!.userId]
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
      res.status(400).json({ message: "Current password is incorrect" });
      return;
    }
    if (currentPassword === newPassword) {
      res.status(400).json({ message: "New password must be different from the current one" });
      return;
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query(`UPDATE users SET password_hash = $1 WHERE user_id = $2`, [
      hash,
      req.user!.userId,
    ]);
    res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to change password" });
  }
});

// GET /auth/vendor-only  (test route, only vendors allowed)
router.get("/vendor-only", requireAuth, requireRole("vendor"), (req, res) => {
  res.json({ message: "Hello vendor, you have access" });
});

export default router;