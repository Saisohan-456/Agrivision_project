import { z } from "zod";

export const languageSchema = z.enum(["en", "hi", "te"]).default("en");

export const locationSchema = z.object({
  name: z.string().min(2).default("My Farm"),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  district: z.string().min(2),
  state: z.string().min(2),
  soilType: z.string().min(2).default("Loamy soil"),
  irrigationSource: z.string().min(2).default("Rainfed")
});

export const cropRequestSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  district: z.string().min(2).default("Guntur"),
  state: z.string().min(2).default("Andhra Pradesh"),
  season: z.enum(["Kharif", "Rabi", "Zaid"]).default("Kharif"),
  soilType: z.string().default("Black cotton soil"),
  irrigationSource: z.string().default("Canal + borewell")
});

export const chatRequestSchema = z.object({
  message: z.string().min(2).max(1000),
  language: languageSchema,
  location: z.string().optional()
});

export const authRequestSchema = z.object({
  action: z.enum(["register", "login", "google"]),
  name: z.string().min(2).optional(),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  credential: z.string().optional()
});
