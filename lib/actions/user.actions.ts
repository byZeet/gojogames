"use server";

import { isDatabaseConfigured, mongoConnect } from "../connection";
import User from "../models/user.model";

export interface CreateUserInput {
  clerkId: string;
  email: string;
  username: string;
  photo?: string;
}

export async function createUser(user: CreateUserInput) {
  if (!isDatabaseConfigured()) {
    return null;
  }

  try {
    await mongoConnect();
    const newUser = await User.create(user);
    return JSON.parse(JSON.stringify(newUser.toObject()));
  } catch (error) {
    console.error("Error creando usuario:", error);
    throw error;
  }
}

export async function getUserByClerkId(clerkId: string) {
  if (!clerkId || !isDatabaseConfigured()) {
    return null;
  }

  try {
    await mongoConnect();
    const user = await User.findOne({ clerkId }).lean();
    return user ? JSON.parse(JSON.stringify(user)) : null;
  } catch (error) {
    console.error("Error obteniendo usuario:", error);
    return null;
  }
}
