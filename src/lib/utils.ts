import { DeviceObject } from '@/interfaces';

export const boolToOnOff = (b: boolean) => (b ? 'ON' : 'OFF');

export const filterDevicesByTags = (devices: DeviceObject[], filteredTagIds: number[]) => {
  if (filteredTagIds.length === 0) {
    return devices;
  }

  return devices.filter((device: DeviceObject) =>
    device.tags?.some((tagId) => filteredTagIds.includes(tagId))
  );
};

export const getBorderColor = (color: string) => `${color}77`;
export const getDividerColor = (color: string) => `${color}55`;
export const getTextInputStyles = (color: string) => ({
  input: {
    border: `0.5px solid ${getBorderColor(color)}`,
  },
});

export const getLastSeenDate = (last_seen: string | null) => {
  if (last_seen === null) {
    return 'Never';
  }
  const lastSeenDate = new Date(last_seen);
  const lastSeenTime = lastSeenDate.toLocaleTimeString();

  const now = new Date();
  const daysAgo = Math.floor((now.getTime() - lastSeenDate.getTime()) / 24 / 3600 / 1000);
  if (daysAgo === 0) {
    return `Today at ${lastSeenTime}`;
  } else if (daysAgo === 1) {
    return `Yesterday at ${lastSeenTime}`;
  }
  return `${daysAgo} days ago at ${lastSeenTime}`;
};
