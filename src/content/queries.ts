import { getRegistry } from "./loader";
import { STAGE_ORDER } from "@/lib/labels";

export function listProjects() {
  return getRegistry().projects;
}

export function getProjectBySlug(slug: string) {
  return getRegistry().projects.find((p) => p.slug === slug);
}

export function getProjectData(projectId: string) {
  const reg = getRegistry();
  const versions = reg.versions
    .filter((v) => v.projectId === projectId)
    .sort((a, b) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage));
  const provisions = reg.provisions.filter((p) => p.projectId === projectId);
  const events = reg.events.filter((e) => e.projectId === projectId);
  return { versions, provisions, events };
}

export function getProvisionData(provisionId: string) {
  const reg = getRegistry();
  const provision = reg.provisions.find((p) => p.id === provisionId);
  const versionOrder = (id: string) => {
    const v = reg.versions.find((x) => x.id === id);
    return v ? STAGE_ORDER.indexOf(v.stage) : 99;
  };
  const provisionVersions = reg.provisionVersions
    .filter((pv) => pv.provisionId === provisionId)
    .sort((a, b) => versionOrder(a.legislativeVersionId) - versionOrder(b.legislativeVersionId));
  return { provision, provisionVersions };
}

export function getSourcesByIds(ids: string[]) {
  const set = new Set(ids);
  return getRegistry().sources.filter((s) => set.has(s.id));
}

export function getVersion(id: string) {
  return getRegistry().versions.find((v) => v.id === id);
}
