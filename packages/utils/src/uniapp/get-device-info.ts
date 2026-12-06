let deviceInfo: UniNamespace.GetDeviceInfoResult | null = null

/**
 * 获取设备信息（模块级缓存）
 */
export function getDeviceInfo(): UniNamespace.GetDeviceInfoResult {
  if (!deviceInfo) {
    deviceInfo = uni.getDeviceInfo()
  }

  return deviceInfo
}
