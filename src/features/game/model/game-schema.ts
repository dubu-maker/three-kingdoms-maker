import { z } from 'zod'

export const gameSaveSchema = z.object({
  version: z.literal(1),
  characterName: z.string().min(1).max(20),
  year: z.number().int().min(184).max(280),
  month: z.number().int().min(1).max(12),
  stats: z.object({
    무력: z.number().int().min(0).max(100),
    지력: z.number().int().min(0).max(100),
    매력: z.number().int().min(0).max(100),
  }),
})

export type GameSave = z.infer<typeof gameSaveSchema>

export const initialGameSave = gameSaveSchema.parse({
  version: 1,
  characterName: '이름 없는 아이',
  year: 184,
  month: 1,
  stats: {
    무력: 24,
    지력: 31,
    매력: 18,
  },
})
