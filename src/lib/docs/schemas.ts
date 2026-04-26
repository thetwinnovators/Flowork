import { z } from 'zod'

export const CreateCollectionSchema = z.object({
  tenantId: z.string().uuid(),
  name: z.string().min(1, 'Collection name is required'),
  requiredDocs: z.array(z.string().min(1)).min(1, 'At least one document type is required'),
  deadline: z.string().optional(),
})

export type CreateCollectionInput = z.infer<typeof CreateCollectionSchema>

export const UpdateCollectionSchema = CreateCollectionSchema.partial().omit({ tenantId: true })

export type UpdateCollectionInput = z.infer<typeof UpdateCollectionSchema>
