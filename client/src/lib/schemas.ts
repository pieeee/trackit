import { z } from 'zod'

export const statusSchema = z.enum(['todo', 'in-progress', 'in-review', 'done'])
export const prioritySchema = z.enum(['low', 'medium', 'high'])

/* ================================================================
   Field-level Zod schemas — pass these directly into
   <form.Field validators={{ onChange: ... }}>.
   ================================================================ */

export const projectNameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(80, 'Name must be at most 80 characters')

export const projectPrefixSchema = z
  .string()
  .regex(/^[A-Z]{2,6}$/, 'Prefix must be 2–6 uppercase letters')

export const projectDescriptionSchema = z
  .string()
  .max(500, 'Description must be at most 500 characters')

export const ticketTitleSchema = z
  .string()
  .min(1, 'Title is required')
  .max(200, 'Title must be at most 200 characters')

export const ticketDescriptionSchema = z
  .string()
  .max(5000, 'Description must be at most 5000 characters')

export const tagNameSchema = z
  .string()
  .min(1, 'Tag is required')
  .max(40, 'Tag must be at most 40 characters')

/* ================================================================
   Form-level shapes (defaultValues + onSubmit type inference).
   ================================================================ */

export const projectFormSchema = z.object({
  name: projectNameSchema,
  prefix: projectPrefixSchema,
  description: projectDescriptionSchema,
})
export type ProjectForm = z.infer<typeof projectFormSchema>

export const ticketFormSchema = z.object({
  title: ticketTitleSchema,
  description: ticketDescriptionSchema,
  status: statusSchema,
  priority: prioritySchema,
  tag_ids: z.array(z.number().int().positive()),
  blocker_ids: z.array(z.number().int().positive()),
})
export type TicketForm = z.infer<typeof ticketFormSchema>

export const tagFormSchema = z.object({
  tag: tagNameSchema,
})
export type TagForm = z.infer<typeof tagFormSchema>
