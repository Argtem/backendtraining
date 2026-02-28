import bcrypt from "bcrypt";

export async function hashPass(pass: string): Promise<string> {
  return await bcrypt.hash(pass, 10);
}
export const comparePass = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};