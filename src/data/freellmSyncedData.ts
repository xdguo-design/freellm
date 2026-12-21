import meta from './synced/meta.json';
import offersPart1 from './synced/offersPart1.json';
import offersPart2 from './synced/offersPart2.json';
import curatedModels from './synced/curatedModels.json';
import agents from './synced/agents.json';
import skills from './synced/skills.json';
import radar from './synced/radar.json';
import wechatNews from './synced/wechatNews.json';
import prompts from './synced/prompts.json';

export const freellmSyncedData = {
  syncedFrom: meta.syncedFrom,
  syncedAt: meta.syncedAt,
  stats: meta.stats,
  dailyHeadline: meta.dailyHeadline,
  offers: [...offersPart1, ...offersPart2],
  curatedModels,
  agents,
  skills,
  radar,
  wechatNews,
  latency: meta.latency,
  prompts,
};

export default freellmSyncedData;
