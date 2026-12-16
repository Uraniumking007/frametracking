import type { Platform } from './api'

/**
 * Platform validation result
 */
export interface PlatformValidation {
  platform: Platform
  isValid: boolean
}

/**
 * Valid platform values
 */
export const VALID_PLATFORMS: Platform[] = ['pc', 'ps4', 'xb1', 'swi']

/**
 * Default platform
 */
export const DEFAULT_PLATFORM: Platform = 'pc'

/**
 * Validates and normalizes a platform string
 * @param platformParam - The platform parameter to validate
 * @returns A validated Platform value (defaults to 'pc' if invalid)
 */
export function validatePlatform(platformParam: string | null): Platform {
  return validatePlatformStrict(platformParam).platform
}

/**
 * Validates a platform and returns validation result
 * @param platformParam - The platform parameter to validate
 * @returns PlatformValidation object with platform and isValid flag
 */
export function validatePlatformStrict(
  platformParam: string | null,
): PlatformValidation {
  if (!platformParam) {
    return { platform: DEFAULT_PLATFORM, isValid: false }
  }

  const key = String(platformParam).toLowerCase()
  const normalized = VALID_PLATFORMS.find(p => p === key)
  const isValid = normalized !== undefined

  return {
    platform: isValid ? normalized : DEFAULT_PLATFORM,
    isValid,
  }
}

/**
 * Extracts platform from URL search params
 * @param url - The URL to extract platform from
 * @returns Validated Platform value
 */
export function getPlatformFromUrl(url: string | URL): Platform {
  const urlObj = new URL(url)
  const platformParam = urlObj.searchParams.get('platform')

  return validatePlatform(platformParam)
}

