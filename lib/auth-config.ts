export function isClerkConfigured(): boolean {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();
  return Boolean(publishableKey && publishableKey.startsWith("pk_"));
}

export function isClerkServerConfigured(): boolean {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();
  const secretKey = process.env.CLERK_SECRET_KEY?.trim();
  return Boolean(
    publishableKey &&
      publishableKey.startsWith("pk_") &&
      secretKey &&
      secretKey.startsWith("sk_")
  );
}
