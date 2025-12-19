
interface Config {
  openRouterApiKey: string;
  openRouterBaseUrl: string;
  aiModelName: string;
  appUrl: string;
}

const getEnvParam = (key: string, required: boolean = true): string => {
  const value = process.env[key];
  if (required && !value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value || '';
};

const config: Config = {
  openRouterApiKey: getEnvParam('OPENROUTER_API_KEY'),
  openRouterBaseUrl: getEnvParam('OPENROUTER_BASE_URL', false) || 'https://openrouter.ai/api/v1',
  aiModelName: getEnvParam('AI_MODEL_NAME', false) || 'google/gemini-2.0-flash-exp:free', // Default to free model
  appUrl: getEnvParam('NEXT_PUBLIC_APP_URL', false) || 'https://textiq.app',
};

export default config;
