import { prisma } from "@/server/db";
import type { RegistrationInput } from "@/lib/validation";

export async function createRegistration(input: RegistrationInput) {
  let programId = input.programId || null;
  let message = input.message || null;

  if (programId) {
    const program = await prisma.program.findUnique({ where: { id: programId }, select: { id: true } });
    if (!program) {
      // The registration form's "which Mahamudra course" picker submits
      // plain labels instead of real Program ids. Rather than letting the
      // foreign key constraint fail the whole submission, keep the
      // student's choice visible to the office in the message instead.
      message = message ? `${message}\n\nRequested program: ${programId}` : `Requested program: ${programId}`;
      programId = null;
    }
  }

  return prisma.registration.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      age: input.age ?? null,
      gender: input.gender || null,
      phone: input.phone || null,
      address: input.address || null,
      profession: input.profession || null,
      programId,
      message,
    },
  });
}
