/**
 * Plain-English labels for every field in the save.
 * Keys are generalised paths: array items become [], and keys inside timers,
 * purchase history, flags and analytics (which are names, not fields) become *.
 */

export type FieldOpts = { ro?: boolean; min?: bigint; max?: bigint };
export type FieldInfo = [label: string | null, desc: string, opts?: FieldOpts];

/** Top-level sections of the save, in plain words. */
export const SECTION: Record<string, string> = {
  onlinePlayerProfile: 'Online profile', surferProfiles: 'Surfers', surferSkinProfiles: 'Surfer outfits', boardProfiles: 'Boards',
  districtProfiles: 'City districts', leaderboardProfiles: 'Leaderboards', timers: 'Timers', incrementalPurchases: 'Repeat purchases',
  purchaseHistory: 'Purchase history', counters: 'Reward tiers', dailyDeal: 'Daily deals', consent: 'Privacy', wallet: 'Wallet',
  analytics: 'Analytics', dailyMissions: 'Daily missions', seasonMissions: 'Season missions', dailyMissionHistory: 'Daily mission history',
  mainlineMissions: 'Main missions', dailyAdRewards: 'Daily ad rewards', seasonPassClaimedRewards: 'Season pass rewards claimed',
  cloudsave: 'Cloud save', interstitialHistory: 'Ad history', trialCompleteMissions: 'Trial missions', incompleteRun: 'Unfinished run',
  flags: 'Screens and tutorials seen', claimedRewards: 'Claimed rewards', missionProgresses: 'Missions and achievements',
  timestamps: 'Timestamps', crew: 'Crew', goals: 'Goals', quest: 'Quest', activeScheduledCampaignProfile: 'Weekly campaign',
  dailyScoreGoals: 'Daily score goals', rewardAds: 'Reward ads', piggyBank: 'Piggy bank', campaignDistrictProfiles: 'Campaign districts',
  avatarProfiles: 'Avatars', surferSkinDiscountProducts: 'Outfit discounts', boostedRunMultiplier: 'Run boost', dailyTrials: 'Daily trials',
  scores: 'Campaign scores', scoreChallenges: 'Score challenges', scheduledDefenseChallenges: 'Defense challenges',
  forcedUnlockedFeatures: 'Unlocked features',
};
/** Sections whose keys are names rather than fields. */
export const DYNAMIC = new Set(['timers', 'purchaseHistory', 'flags', 'analytics']);

/** ro = an internal ID that should not be edited. */
const RO: FieldOpts = { ro: true };
const POS: FieldOpts = { min: 0n };
const LVL: FieldOpts = { min: 1n, max: 20n };

export const FIELDS: Record<string, FieldInfo> = {
  'runs': ['Runs played', 'Total number of runs you have played.', POS],
  'trialRuns': ['Trial runs played', 'Runs played in daily trials.', POS],
  'campaignRuns': ['Campaign runs played', 'Runs played in the city campaign.', POS],
  'character': ['Selected surfer', 'The surfer you play as. Pick a different one in the game.', RO],
  'district': ['Current district', 'The city district you are in. Change it in the game.', RO],
  'districtRecentUnlock': ['Last district unlocked', 'Marks the district you unlocked most recently.', RO],
  'tutorialStep': ['Tutorial progress', 'How far you are through the tutorial.', POS],
  'stompedTimes': ['Stomps', 'How many times you have stomped during runs.', POS],
  'tarpBouncedTimes': ['Tarp bounces', 'How many times you have bounced on a tarp.', POS],
  'bubbleBouncedTimes': ['Bubble bounces', 'How many times you have bounced on a bubble.', POS],
  'boardActivatedTimes': ['Board uses', 'How many times you have used your board in a run.', POS],
  'onlinePlayerProfile.name': ['Player name', 'Your public name. The game may change it back when it syncs online.'],
  'onlinePlayerProfile.renameableAt': ['Can rename after', 'Date after which you can change your name again. 0001-01-01 means any time.'],
  'playerLadderClaimed': ['Player level rewards', 'Level-up rewards waiting to be claimed. Usually empty.'],
  'trialLadderClaimed': ['Trial rewards', 'Trial rewards waiting to be claimed. Usually empty.'],
  'onlinePlayerProfile.tag': ['Player tag', 'Your unique player code.', RO],
  'surferProfiles[].id': ['Surfer', 'Which surfer this is.', RO],
  'surferProfiles[].level': ['Level', 'Upgrade level of this surfer.', LVL],
  'surferProfiles[].isUnlocked': ['Unlocked', 'Whether you own this surfer.'],
  'surferProfiles[].wasSeen': ['Seen', 'Whether the game has shown you this surfer. Turning it on removes the "new" badge.'],
  'surferProfiles[].highScore': ['High score', 'Your best score with this surfer.', POS],
  'surferProfiles[].selectedSkin': ['Outfit worn', 'The outfit this surfer wears. Change it in the game.', RO],
  'surferSkinProfiles[].id': ['Outfit', 'Which outfit this is.', RO],
  'surferSkinProfiles[].isUnlocked': ['Unlocked', 'Whether you own this outfit.'],
  'surferSkinProfiles[].wasSeen': ['Seen', 'Whether the game has shown you this outfit.'],
  'boardProfiles[].id': ['Board', 'Which board this is.', RO],
  'boardProfiles[].level': ['Level', 'Upgrade level of this board.', LVL],
  'boardProfiles[].isUnlocked': ['Unlocked', 'Whether you own this board.'],
  'boardProfiles[].wasSeen': ['Seen', 'Whether the game has shown you this board.'],
  'districtProfiles[].id': ['District', 'Which district this is.', RO],
  'districtProfiles[].isUnlocked': ['Unlocked', 'Whether this district is open to play.'],
  'districtProfiles[].wasSeen': ['Seen', 'Whether the game has shown you this district.'],
  'leaderboardProfiles[].id': ['Leaderboard', 'Which leaderboard this is.', RO],
  'leaderboardProfiles[].resetTime': ['Resets at', 'When this leaderboard round ends.'],
  'leaderboardProfiles[].surferDataTag': ['Surfer used', 'The surfer used for your best score.', RO],
  'leaderboardProfiles[].bestScore': ['Best score', 'Your best score on this leaderboard.', POS],
  'leaderboardProfiles[].previousCycleRewardClaimed': ['Last reward claimed', 'Whether you collected the reward for the previous round.'],
  'leaderboardProfiles[].surferSkinDataTag': ['Outfit used', 'The outfit used for your best score.', RO],
  'leaderboardProfiles[].currentCycle': ['Current round', 'Number of the current leaderboard round.', POS],
  'leaderboardProfiles[].previousCycle': ['Previous round', 'Number of the previous leaderboard round.', POS],
  'timers.*.identifier': ['Timer', 'Which timer this is.', RO],
  'timers.*.serverTimerAsTicks': ['Started at', 'When this timer started, in ticks (10,000,000 ticks = 1 second, counted from the year 1).', POS],
  'timers.*.cooldownAsTicks': ['Wait time', 'How long this timer runs, in ticks. 10,000,000 ticks = 1 second.', POS],
  'purchaseHistory.*.PurchaseCount': ['Times bought', 'How many times you have bought this item.', POS],
  'purchaseHistory.*.PurchaseDates[]': ['Bought on', 'Date and time of this purchase.'],
  'counters[].CounterType': ['Counter type', 'What this counter tracks.', RO],
  'counters[].Id': ['Item', 'The item this counter belongs to.', RO],
  'counters[].Count': ['Reward tier', 'Highest reward tier reached for this item.', POS],
  'dailyDeal.dailyDeals[].slotId': ['Deal slot', 'Which shop slot this deal is in.', RO],
  'dailyDeal.dailyDeals[].slotSeed': ['Deal seed', 'Decides which deal appears in this slot.', POS],
  'dailyDeal.dailyDeals[].itemDatatag': ['Item on offer', 'The item this deal sells.', RO],
  'dailyDeal.dailyDeals[].amount': ['Amount on offer', 'How much of the item the deal gives.', POS],
  'consent.dataProcessingState': ['Data consent', 'Your privacy consent choice.'],
  'wallet[].dataTag': ['Currency', 'Which currency this is.', RO],
  'wallet[].count': ['Amount', 'How much of this currency you have.', POS],
  'analytics.*': [null, 'A tracking marker. It does not change gameplay.'],
  'level': ['Player level', 'Your account level, shown on your profile.', { min: 1n }],
  'xp': ['XP', 'Experience points. Earning XP raises your player level.', POS],
  'globalScoreRunMultiplier': ['Score multiplier bonus', 'Extra score multiplier added to every run.', POS],
  'additionalMissionSlotsAmount': ['Extra mission slots', 'How many extra mission slots you have.', POS],
  'dailyMissionHistory[]': ['Past daily mission', 'A daily mission you were given before.', RO],
  'dailyMissionLastReset': ['Missions last reset', 'When daily missions last reset.'],
  'dailyMissionLastResetSeen': ['Last reset you saw', 'The last daily mission reset the game showed you.'],
  'dailyMissionResetTimeStamp': ['Mission reset time', 'Time of the next daily mission reset.', POS],
  'currentMainlineMissionSetIndex': ['Main mission set', 'Which set of main missions you are on.', POS],
  'isCurrentMainlineMissionSetClaimed': ['Mission set reward claimed', 'Whether you collected the reward for the current main mission set.'],
  'hasCompletedAllMainlineMissionSets': ['All main missions done', 'Whether you finished every main mission set.'],
  'selectedBoard': ['Selected board', 'The board you ride. Pick a different one in the game.', RO],
  'hasRefreshedDailyMissionsWithAd': ['Missions refreshed with an ad', 'Whether you already refreshed missions by watching an ad today.'],
  'introductionTrialStartDate': ['Trials intro date', 'When the daily trials introduction started.'],
  'hasSeenTrialsInfo': ['Seen trials info', 'Whether the game has shown you the trials explanation.'],
  'dailyAdRewards[].RewardType': ['Reward', 'Which currency this ad reward gives.', RO],
  'dailyAdRewards[].RewardValue': ['Reward amount', 'How much this ad reward gives.', POS],
  'dailyAdRewards[].Claimed': ['Claimed', 'Whether you collected this ad reward today.'],
  'hasSeenDailyAdRewards': ['Seen daily ad rewards', 'Whether the game has shown you the daily ad rewards.'],
  'seasonPassId': ['Season', 'Which season pass this is.', RO],
  'seasonPassPoints': ['Season pass points', 'Points that move you along the season pass reward track.', POS],
  'seasonPassPurchased': ['Premium pass', 'Turns on the paid tier of the season pass and its extra rewards.'],
  'seasonPassClaimedRewards[]': ['Claimed reward', 'A season pass reward you already collected.', RO],
  'hasSeenPremiumPassActivation': ['Seen premium pass screen', 'Whether the game has shown you the premium pass activation.'],
  'hasSeenNewSeason': ['Seen new season', 'Whether the game has shown you the new season.'],
  'seasonPassClaimedOverflowRewardsAmount': ['Bonus rewards claimed', 'Rewards collected after finishing the season pass track.', POS],
  'cloudsave.askedToLinkAccount': ['Asked to link account', 'Whether the game asked you to link an account for cloud save.'],
  'incompleteRun.time': ['Run time', 'Length of a run that did not finish, in seconds.'],
  'incompleteRun.score': ['Run score', 'Score of a run that did not finish.', POS],
  'incompleteRun.coins': ['Run coins', 'Coins collected in a run that did not finish.', POS],
  'incompleteRun.keys': ['Run keys', 'Keys collected in a run that did not finish.', POS],
  'incompleteRun.level': ['Run level', 'Level reached in a run that did not finish.', POS],
  'flags.*': [null, 'An on/off marker the game uses to remember screens, tutorials and features you have seen.'],
  'claimedRewards[].Id': ['Reward', 'Which reward this is.', RO],
  'claimedRewards[].Origin': ['Reward from', 'Where this reward came from.', RO],
  'claimedRewards[].Count': ['Times claimed', 'How many times you collected this reward.', POS],
  'missionProgresses[].id': ['Mission', 'Which mission this is.', RO],
  'missionProgresses[].progress': ['Progress', 'How far you are through this mission.', POS],
  'missionProgresses[].isComplete': ['Complete', 'Whether you finished this mission.'],
  'missionProgresses[].isClaimed': ['Reward claimed', 'Whether you collected this mission\'s reward.'],
  'missionProgresses[].creationUnixTimestamp': ['Created', 'When this mission was given to you.', POS],
  'missionProgresses[].creationUnixTimestampSeconds': ['Created', 'When this mission was given to you, in seconds since 1970.', POS],
  'missionProgresses[].featureType': ['Mission type', 'What kind of mission this is.', RO],
  'timestamps[].Id': ['Timestamp', 'What this timestamp records.', RO],
  'timestamps[].Ticks': ['Time', 'The recorded time.', POS],
  'crew[].SurferId': ['Crew member', 'A surfer in your crew. Change your crew in the game.', RO],
  'goals[].id': ['Goal', 'Which goal this is.', RO],
  'goals[].completed': ['Completed', 'Whether you finished this goal.'],
  'activeScheduledCampaignProfile.activeScheduledCampaignId': ['Campaign', 'The weekly campaign that is running.', RO],
  'activeScheduledCampaignProfile.playableSurfers[]': ['Playable surfer', 'A surfer you can use in the weekly campaign.', RO],
  'dailyScoreGoals.drawnLadderId': ['Goal set', 'Today\'s set of daily score goals.', RO],
  'dailyScoreGoals.lastScheduleCycle': ['Last cycle', 'The last day of score goals you played.', POS],
  'dailyScoreGoals.accumulatedScore': ['Score so far', 'Score collected towards today\'s goals.', POS],
  'gameVersion': ['Game version', 'The game version that last saved this file.', RO],
  'rewardAds.rewardAdsSeenToday': ['Reward ads watched', 'Reward ads you watched today.', POS],
  'rewardAds.rewardAdsResetDay': ['Ad count resets', 'When the daily ad count resets.'],
  'lifetimeReviveCount': ['Revives used', 'Revives you have used, all time.', POS],
  'lifetimeMaxPurchasePrice': ['Biggest purchase', 'Price of your most expensive purchase.', POS],
  'piggyBank.currentId': ['Piggy bank', 'Which piggy bank offer you have.', RO],
  'piggyBank.lastSeenProgress': ['Piggy bank fill', 'How full the piggy bank was when you last looked.', POS],
  'piggyBank.skippedCount': ['Times skipped', 'How many times you skipped the piggy bank offer.', POS],
  'piggyBank.lastSentAnalyticsProgress': ['Tracking marker', 'A tracking value. It does not change gameplay.', POS],
  'piggyBank.isFilled': ['Full', 'Whether the piggy bank is full.'],
  'campaignDistrictProfiles[].id': ['District', 'Which campaign district this is.', RO],
  'campaignDistrictProfiles[].isUnlocked': ['Unlocked', 'Whether this campaign district is open.'],
  'avatarProfiles[].id': ['Avatar', 'A profile picture you own.', RO],
  'selectedAvatar': ['Selected avatar', 'Your profile picture. Change it in the game.', RO],
  'surferSkinDiscountProducts.items[].dataTag': ['Discounted outfit', 'An outfit currently on sale for you.', RO],
  'boostedRunMultiplier.runMultiplier': ['Run boost', 'Score boost multiplier for your next runs.', POS],
  'dailyTrials[].id': ['Trial', 'Which daily trial this is.', RO],
  'dailyTrials[].currentLevelIndex': ['Trial level', 'Which level of this trial you are on.', POS],
  'dailyTrials[].claimedGoalRewards': ['Goal rewards claimed', 'Trial goal rewards you collected.', POS],
  'dailyTrials[].attempts': ['Attempts used', 'Attempts used on this trial today.', POS],
  'dailyTrials[].surfers[]': ['Trial surfer', 'A surfer you can use in this trial.', RO],
  'scores[].id': ['Stage', 'Which campaign stage this is.', RO],
  'scores[].score': ['High score', 'Your best score on this stage.', POS],
  'fame': ['Fame', 'Your fame points.', POS],
  'lifetimeMaxFame': ['Highest fame', 'The most fame you have ever had.', POS],
  'lastSeenFame': ['Fame last shown', 'Fame the game last showed you.', POS],
  'forcedUnlockedFeatures[]': ['Unlocked feature', 'A game feature that is switched on for you.', RO],
};


export function humanize(k: string | number): string {
  const s = String(k)
    .replace(/[_.]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Turn a real path into the generalised key used by FIELDS. */
export function genPath(path: readonly (string | number)[]): string {
  let s = '';
  path.forEach((k, i) => {
    if (typeof k === 'number') s += '[]';
    else s += (s ? '.' : '') + (i === 1 && DYNAMIC.has(String(path[0])) ? '*' : k);
  });
  return s;
}
