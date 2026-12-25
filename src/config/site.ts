const repositoryUrl = "https://github.com/barrosohub/remote-jobs-for-devs";

export const site = {
  name: "Remote Jobs for Devs",
  repositoryUrl,
  donateUrl: "https://github.com/sponsors/barrosohub",
  suggestUrl: `${repositoryUrl}/issues/new?template=suggest-platform.yml`,
} as const;

/** Opens the correction form with the platform already filled in. */
export function correctionUrl(platform: string): string {
  const params = new URLSearchParams({
    template: "correct-platform.yml",
    title: `Correct ${platform}`,
    platform,
  });
  return `${repositoryUrl}/issues/new?${params.toString()}`;
}
