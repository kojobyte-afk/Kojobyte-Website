import { z } from "zod";
import { enquiryCategories } from "@/lib/data/company";

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120, "Name is too long."),
  email: z.email("Please enter a valid email address.").trim().max(200),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long.")
    .refine((v) => v === "" || /^[+()\d\s-]{7,}$/.test(v), "Please enter a valid phone number.")
    .optional()
    .transform((v) => (v ? v : undefined)),
  category: z.enum(enquiryCategories, "Please choose an enquiry type."),
  subject: z.string().trim().min(3, "Please add a subject.").max(160, "Subject is too long."),
  message: z
    .string()
    .trim()
    .min(10, "Please write a message of at least 10 characters.")
    .max(5000, "Message is too long (5,000 characters max)."),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
export type EnquiryField = keyof EnquiryInput;

export type EnquiryFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<EnquiryField, string>>;
  values?: Partial<Record<EnquiryField, string>>;
};
