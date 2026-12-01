import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { nanoid } from "nanoid";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { createApplication, getApplicationByIdAndPhone, getApplicationByTransactionId, listApplications, updateApplicationStatus } from "./db";
import { storageGetSignedUrl, storagePut } from "./storage";

const ADMIN_EMAIL = "mahrahi774@gmail.com";
const DEADLINE = new Date("2026-12-15T23:59:59+06:00");
const FRANCHISES = ["The Royals", "The Warriors", "The Hunters", "The Lions", "The Sixers", "The Fortune"] as const;
const FRANCHISE_LOGOS: Partial<Record<(typeof FRANCHISES)[number], string>> = {
  "The Royals": "/manus-storage/public/the-royals_530cb296.jpg",
  "The Warriors": "/manus-storage/public/the-warriors_d4a585f6.jpg",
  "The Hunters": "/manus-storage/public/the-hunters_a4ccbad5.jpg",
  "The Lions": "/manus-storage/public/the-lions_9f732e4c.jpg",
};
const MAX_PLAYER_PHOTO_BYTES = 2 * 1024 * 1024;

function isApplicationOpen() {
  return new Date() <= DEADLINE;
}

function createApplicationId(type: "player" | "franchise") {
  const prefix = type === "player" ? "GPL-P" : "GPL-F";
  return `${prefix}-${nanoid(8).toUpperCase()}`;
}

function decodePlayerPhoto(photoData: string) {
  const match = photoData.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Player photo হিসেবে JPG, PNG বা WebP ফাইল দিন।" });
  }
  const buffer = Buffer.from(match[2].replace(/\s/g, ""), "base64");
  if (!buffer.length || buffer.length > MAX_PLAYER_PHOTO_BYTES) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Player photo সর্বোচ্চ 2MB হতে হবে।" });
  }
  const extension = match[1] === "image/jpeg" ? "jpg" : match[1].slice("image/".length);
  return { buffer, contentType: match[1], extension };
}

const applicationInput = z.object({
  applicationType: z.enum(["player", "franchise"]),
  fullName: z.string().trim().min(2, "নাম লিখুন").max(160),
  phone: z.string().trim().min(8, "সঠিক ফোন নম্বর দিন").max(32),
  email: z.string().trim().email("সঠিক ইমেইল দিন").optional().or(z.literal("")),
  address: z.string().trim().max(1000).optional().or(z.literal("")),
  dateOfBirth: z.string().trim().max(32).optional().or(z.literal("")),
  age: z.string().trim().max(8).optional().or(z.literal("")),
  playerRole: z.string().trim().max(40).optional().or(z.literal("")),
  battingStyle: z.string().trim().max(40).optional().or(z.literal("")),
  bowlingStyle: z.string().trim().max(60).optional().or(z.literal("")),
  experience: z.string().trim().max(2000).optional().or(z.literal("")),
  jerseySize: z.string().trim().max(12).optional().or(z.literal("")),
  emergencyContactName: z.string().trim().max(160).optional().or(z.literal("")),
  emergencyContactPhone: z.string().trim().max(32).optional().or(z.literal("")),
  ownerName: z.string().trim().max(160).optional().or(z.literal("")),
  managerName: z.string().trim().max(160).optional().or(z.literal("")),
  teamDescription: z.string().trim().max(2000).optional().or(z.literal("")),
  homeGround: z.string().trim().max(180).optional().or(z.literal("")),
  teamColor: z.string().trim().max(80).optional().or(z.literal("")),
  // An older/browser client may submit the blank select value for players.
  // Treat it as omitted rather than rejecting an otherwise valid application.
  preferredFranchise: z.union([z.enum(FRANCHISES), z.literal("")]).optional(),
  photoData: z.string().max(4_000_000).optional().or(z.literal("")),
  paymentMethod: z.enum(["bkash", "nagad"]),
  transactionId: z.string().trim().min(4, "Transaction ID দিন").max(120),
  consent: z.literal(true, { message: "সম্মতি দিতে হবে" }),
});

function assertAdminEmail(email?: string | null) {
  if (!email || email.toLowerCase() !== ADMIN_EMAIL) {
    throw new TRPCError({ code: "FORBIDDEN", message: "এই admin panel ব্যবহারের অনুমতি নেই।" });
  }
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  site: router({
    config: publicProcedure.query(() => ({
      season: "GPL-2026",
      deadline: DEADLINE.toISOString(),
      isOpen: isApplicationOpen(),
      playerFee: 20,
      franchiseFee: 500,
      paymentNumber: "01613076654",
      venue: "গোটারগ্রাম পশ্চিম মাঠ",
      location: "গোটারগ্রাম, জকিগঞ্জ, সিলেট",
    })),
  }),
  applications: router({
    submit: publicProcedure.input(applicationInput).mutation(async ({ input }) => {
      if (!isApplicationOpen()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "আবেদনের সময়সীমা শেষ হয়েছে।" });
      }
      if (input.applicationType === "franchise" && !input.preferredFranchise) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "একটি ফ্রাঞ্চাইজি পছন্দ করুন।" });
      }
      if (input.applicationType === "player" && !input.photoData) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Player ID card-এর জন্য একটি photo দিন।" });
      }
      try {
        const duplicate = await getApplicationByTransactionId(input.transactionId);
        if (duplicate) {
          throw new TRPCError({ code: "CONFLICT", message: "এই Transaction ID দিয়ে আগে আবেদন করা হয়েছে।" });
        }
        const fee = input.applicationType === "player" ? 20 : 500;
        const applicationId = createApplicationId(input.applicationType);
        const photo = input.applicationType === "player" && input.photoData ? decodePlayerPhoto(input.photoData) : null;
        const photoUpload = photo
          ? await storagePut(`private/applications/${applicationId}/player-photo.${photo.extension}`, photo.buffer, photo.contentType)
          : null;
        const { photoData: _photoData, ...applicationFields } = input;
        const result = await createApplication({
          ...applicationFields,
          email: input.email || null,
          address: input.address || null,
          dateOfBirth: input.dateOfBirth || null,
          age: input.age || null,
          playerRole: input.playerRole || null,
          battingStyle: input.battingStyle || null,
          bowlingStyle: input.bowlingStyle || null,
          experience: input.experience || null,
          jerseySize: input.jerseySize || null,
          emergencyContactName: input.emergencyContactName || null,
          emergencyContactPhone: input.emergencyContactPhone || null,
          ownerName: input.ownerName || null,
          managerName: input.managerName || null,
          teamDescription: input.teamDescription || null,
          homeGround: input.homeGround || null,
          teamColor: input.teamColor || null,
          preferredFranchise: input.preferredFranchise || null,
          photoKey: photoUpload?.key ?? null,
          applicationId,
          status: "pending",
          consent: true,
        });
        return { applicationId: result?.applicationId, fee };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        const dbError = error as { code?: string; errno?: number };
        if (dbError.code === "ER_DUP_ENTRY" || dbError.errno === 1062) {
          throw new TRPCError({ code: "CONFLICT", message: "এই Transaction ID দিয়ে আগে আবেদন করা হয়েছে।" });
        }
        console.error("[Applications] Submit failed:", error instanceof Error ? error.message : "unknown error");
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "আবেদন সংরক্ষণ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" });
      }
    }),
    status: publicProcedure.input(z.object({
      applicationId: z.string().trim().min(6).max(32),
      phone: z.string().trim().min(8).max(32),
    })).query(async ({ input }) => {
      const application = await getApplicationByIdAndPhone(input.applicationId, input.phone);
      if (!application) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Application ID বা মোবাইল নম্বর মিলছে না।" });
      }

      let photoUrl: string | null = null;
      if (application.status === "approved" && application.photoKey) {
        try {
          photoUrl = await storageGetSignedUrl(application.photoKey);
        } catch (error) {
          console.error("[Applications] Could not sign player photo:", error instanceof Error ? error.message : "unknown error");
        }
      }

      return {
        applicationId: application.applicationId,
        applicationType: application.applicationType,
        status: application.status,
        fullName: application.fullName,
        preferredFranchise: application.preferredFranchise,
        ownerName: application.ownerName,
        playerRole: application.playerRole,
        photoUrl,
        franchiseLogoUrl: application.preferredFranchise ? FRANCHISE_LOGOS[application.preferredFranchise as (typeof FRANCHISES)[number]] ?? null : null,
        createdAt: application.createdAt,
        updatedAt: application.updatedAt,
      };
    }),
  }),
  admin: router({
    applications: adminProcedure.query(async ({ ctx }) => {
      assertAdminEmail(ctx.user.email);
      return listApplications();
    }),
    updateStatus: adminProcedure.input(z.object({ applicationId: z.string(), status: z.enum(["pending", "under_review", "approved", "rejected"]) })).mutation(async ({ ctx, input }) => {
      assertAdminEmail(ctx.user.email);
      return updateApplicationStatus(input.applicationId, input.status);
    }),
  }),
});

export type AppRouter = typeof appRouter;
