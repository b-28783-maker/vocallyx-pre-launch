export async function resolveSignup(
  insertedId: string | undefined,
  findExistingId: () => Promise<string | undefined>,
) {
  if (insertedId) return { id: insertedId, isNew: true };

  const existingId = await findExistingId();
  if (!existingId) throw new Error("Could not retrieve waitlist signup");
  return { id: existingId, isNew: false };
}
