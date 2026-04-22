import { z } from 'zod'

export const LineItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().positive('Must be > 0'),
  unitPrice: z.number().nonnegative('Must be >= 0'),
})

export type LineItem = z.infer<typeof LineItemSchema>

export const CreateInvoiceSchema = z.object({
  clientName: z.string().min(1, 'Client name is required'),
  clientEmail: z.string().email('Valid email required'),
  lineItems: z.array(LineItemSchema).min(1, 'At least one line item is required'),
  taxRate: z.number().min(0).max(100).default(0),
  dueDate: z.string().optional(),
})

export type CreateInvoiceInput = z.infer<typeof CreateInvoiceSchema>

export const UpdateInvoiceSchema = CreateInvoiceSchema.partial()

export type UpdateInvoiceInput = z.infer<typeof UpdateInvoiceSchema>
