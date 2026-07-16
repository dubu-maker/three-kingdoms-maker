import { describe, expect, it } from 'vitest'
import type { CharacterStats } from '@/features/character-creation/model/character-creation'
import {
  advanceChanganPhase,
  createInitialChanganCampaign,
  getChanganCommands,
  getChanganMilestone,
  getChanganMonthlyUpkeep,
  getChanganWaveForecast,
  getChanganWorldState,
  resolveChanganCommand,
  resolveChanganMilestone,
  resolveChanganRole,
  type ChanganContext,
} from './changan-campaign'

const stats: CharacterStats = {
  martial: 30,
  intelligence: 30,
  leadership: 30,
  charisma: 30,
  health: 80,
  stress: 0,
  gold: 60,
}

function context(overrides: Partial<ChanganContext> = {}): ChanganContext {
  return {
    year: 190,
    month: 1,
    stats,
    campaign: createInitialChanganCampaign('merchant_child', 'market_alleys'),
    ...overrides,
  }
}

describe('Changan campaign', () => {
  it('maps generated backgrounds to one of three starting ladders', () => {
    expect(resolveChanganRole('fallen_noble', 'strict_discipline')).toBe(
      'court_attendant',
    )
    expect(resolveChanganRole('frontier_warrior', 'open_fields')).toBe(
      'liang_soldier',
    )
    expect(resolveChanganRole('merchant_child', 'market_alleys')).toBe(
      'market_merchant',
    )
  })

  it('keeps ordinary months open until a dated historical crisis arrives', () => {
    expect(getChanganMilestone(context())).toBeNull()
    const crisis = getChanganMilestone(context({ year: 192, month: 3 }))

    expect(crisis?.id).toBe('linked_plot')
    expect(crisis?.title).toContain('왕윤')
  })

  it('locks commands whose material cost cannot be paid', () => {
    const poor = context({
      stats: { ...stats, gold: 4 },
      campaign: {
        ...createInitialChanganCampaign('merchant_child', 'market_alleys'),
        food: 3,
      },
    })
    const commands = getChanganCommands(poor)

    expect(
      commands.find((command) => command.id === 'build_connections')?.locked,
    ).toBe(true)
    expect(
      commands.find((command) => command.id === 'relieve_people')?.locked,
    ).toBe(true)
  })

  it('shows the office ladder from the start but locks it behind aptitude', () => {
    const commands = getChanganCommands(
      context({
        stats: { ...stats, intelligence: 8 },
        campaign: createInitialChanganCampaign(
          'merchant_child',
          'market_alleys',
        ),
      }),
    )
    const office = commands.find((command) => command.id === 'seek_office')

    expect(office).toBeDefined()
    expect(office?.locked).toBe(true)
    expect(office?.requirement).toContain('조정 관계 5 또는 지략 12')
  })

  it('unlocks a skilled card deterministically after its ladder conditions are met', () => {
    const campaign = createInitialChanganCampaign(
      'frontier_warrior',
      'military_drums',
    )
    campaign.commandHistory = [1, 2, 3].map((month) => ({
      year: 190,
      month,
      commandId: 'martial_training',
      title: '군영에서 무예를 닦는다',
    }))
    const commands = getChanganCommands(
      context({ stats: { ...stats, martial: 15 }, campaign }),
    )

    expect(
      commands.find((command) => command.id === 'night_patrol')?.locked,
    ).toBe(false)
  })

  it('requires a cross-ladder introduction letter for elite bodyguard work', () => {
    const campaign = createInitialChanganCampaign(
      'frontier_warrior',
      'military_drums',
    )
    campaign.commandHistory = [1, 2, 3].map((month) => ({
      year: 190,
      month,
      commandId: 'martial_training',
      title: '군영에서 무예를 닦는다',
    }))
    const locked = getChanganCommands(context({ campaign })).find(
      (command) => command.id === 'vip_bodyguard',
    )
    campaign.flags.push('item:introduction_letter')
    const opened = getChanganCommands(context({ campaign })).find(
      (command) => command.id === 'vip_bodyguard',
    )

    expect(locked?.locked).toBe(true)
    expect(opened?.locked).toBe(false)
  })

  it('changes advanced command results according to preparation', () => {
    const campaign = createInitialChanganCampaign(
      'fallen_noble',
      'school_and_books',
    )
    campaign.factionRelations.court = 15
    const failed = resolveChanganCommand(
      context({ stats: { ...stats, intelligence: 26 }, campaign }),
      'promotion_exam',
    )
    const passed = resolveChanganCommand(
      context({ stats: { ...stats, intelligence: 32 }, campaign }),
      'promotion_exam',
    )

    expect(failed.title).toContain('낙방')
    expect(failed.effects.flagsAdd).not.toContain('career:minor_official')
    expect(passed.title).toContain('합격')
    expect(passed.effects.flagsAdd).toContain('career:minor_official')
  })

  it('turns historical ripples and information into visible preparation', () => {
    const quiet = context({
      stats: { ...stats, intelligence: 8 },
      year: 190,
      month: 8,
    })
    expect(getChanganWorldState(quiet).id).toBe('debased_coinage')
    expect(getChanganWaveForecast(quiet).title).toBe('궁정의 밀모')

    quiet.campaign.flags.push('career:faction_broker')
    expect(getChanganWaveForecast(quiet)).toMatchObject({
      title: '왕윤 주변의 움직임',
      informationLevel: 3,
    })
  })

  it('turns famine in the dogs war into real survival pressure', () => {
    expect(getChanganMonthlyUpkeep('dogs_war', 0)).toMatchObject({
      food: -4,
      stats: { health: -12, stress: 8 },
    })
  })

  it('applies monthly salary and growth from reached professions', () => {
    expect(
      getChanganMonthlyUpkeep('terror', 20, [
        'career:wuzhang',
        'career:minor_official',
      ]),
    ).toMatchObject({
      stats: { gold: 11, leadership: 1, stress: 2 },
    })
  })

  it('punishes historical intervention attempted without preparation', () => {
    const result = resolveChanganMilestone(
      context({ year: 192, month: 3 }),
      'linked_plot',
      'join_plot',
    )

    expect(result.effects.endingId).toBe('executed')
    expect(result.effects.phase).toBe('ended')
  })

  it('opens the Dong Zhuo counter-history when the plot is reported', () => {
    const result = resolveChanganMilestone(
      context({ year: 192, month: 3 }),
      'linked_plot',
      'inform_dong_zhuo',
    )

    expect(result.effects.phase).toBe('dong_zhuo_rule')
    expect(result.effects.flagsAdd).toContain('plot:informed_dong_zhuo')
  })

  it('replaces the dogs war with reconstruction when amnesty succeeds', () => {
    const campaign = createInitialChanganCampaign(
      'fallen_noble',
      'school_and_books',
    )
    campaign.phase = 'brief_spring'
    campaign.factionRelations.court = 40
    const prepared = context({
      year: 192,
      month: 6,
      stats: { ...stats, intelligence: 48 },
      campaign,
    })
    const result = resolveChanganMilestone(
      prepared,
      'western_amnesty',
      'persuade_amnesty',
    )

    expect(result.effects.flagsAdd).toContain(
      'history:western_rebellion_prevented',
    )
    expect(
      advanceChanganPhase(
        'brief_spring',
        result.effects.flagsAdd ?? [],
        192,
        7,
      ),
    ).toBe('reconstruction')
  })

  it('opens distinct official and popular paths to become lord of Changan', () => {
    const campaign = createInitialChanganCampaign(
      'fallen_noble',
      'school_and_books',
    )
    campaign.phase = 'dogs_war'
    campaign.flags.push('route:changan_governor_official')
    campaign.factionRelations.court = 35
    campaign.factionRelations.people = 45
    const milestone = getChanganMilestone(
      context({
        year: 195,
        month: 3,
        stats: { ...stats, intelligence: 45, leadership: 50 },
        campaign,
      }),
    )!

    expect(
      milestone.choices.find((choice) => choice.id === 'become_lord_official')
        ?.locked,
    ).toBe(false)
    expect(
      milestone.choices.find((choice) => choice.id === 'become_lord_people')
        ?.locked,
    ).toBe(true)
  })

  it('locks the true ending until leadership, support, and escort merit are earned', () => {
    const campaign = createInitialChanganCampaign(
      'frontier_warrior',
      'military_drums',
    )
    campaign.phase = 'escape'
    const locked = getChanganMilestone(
      context({ year: 196, month: 8, campaign }),
    )!
    expect(
      locked.choices.find((choice) => choice.id === 'hold_the_emperor')?.locked,
    ).toBe(true)

    campaign.factionRelations.court = 60
    campaign.factionRelations.people = 60
    campaign.escortMerit = 15
    const opened = getChanganMilestone(
      context({
        year: 196,
        month: 8,
        campaign,
        stats: { ...stats, leadership: 75, charisma: 70 },
      }),
    )!
    expect(
      opened.choices.find((choice) => choice.id === 'hold_the_emperor')?.locked,
    ).toBe(false)
  })
})
