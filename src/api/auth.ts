import express, { Request, Response } from "express";
import { hashPass, comparePass } from "../utils/hashPass";
import prisma from "../db";
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
interface RegisterBody {
  username?: string;
  email?: string;
  password?: string;
}

const router = express.Router();

router.post("/login", async (req: Request<{}, {}, { email?: string; password?: string }>, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Ищем пользователя по email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Сравниваем пароль
    const isPasswordValid = await comparePass(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Создаём JWT токен (payload содержит userId)
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

    // Исключаем пароль из ответа
    const { password: _, ...userWithoutPass } = user;

    return res.status(200).json({
      message: "Login successful",
      user: userWithoutPass,
      token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/logout", (req: Request, res: Response) => {
  res.status(200).json({ message: "Logged out successfully. Client should delete token." });
});

router.post(
  "/register",
  async function (req: Request<{}, {}, RegisterBody>, res: Response) {
    try {
      const { username, email, password } = req.body;
      if (!email || !password || !username)
        throw new Error("Email or password error1");
      if (email) {
      } // есть ли такой пользователь в бд
      const hashedPass = await hashPass(password);
      const newUser = prisma.user.create({
        data: { username, email, password: hashedPass },
      });
      return res.status(200).json({ text: newUser });
    } catch (e) {
      return res.status(400).json({ error: e });
    }
  },
);

export default router;
