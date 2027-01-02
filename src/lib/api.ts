import { DeviceObject, DeviceObjectType } from '@/interfaces';
import {
  notifyDeviceNameChanged,
  notifyDeviceNameChangeFailed,
  notifySyncRequestFailed,
  notifySyncRequestStarted,
  notifyTagCreated,
  notifyTagCreateFailed,
  notifyTagsSaved,
  notifyTagsSaveFailed,
  notifyTagUpdated,
  notifyTagUpdateFailed,
} from './notifications';

export type PostValue = number | boolean | string | string[];

export interface PostData {
  mqtt_id: number | number[];
  device_type_name: string;
  name: string;
  value: PostValue;
}

export const getRequestAllDeviceDataLastSentFromAPI = async () => {
  const response = await fetch('/api/request_all_device_data_last_sent/');
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    throw new Error(response.statusText);
  }
  return await response.json();
};

export const broadcastRequestDevicesState = async () => {
  const response = await fetch('/api/broadcast_request_devices_state/', {
    method: 'HEAD',
  });
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    notifySyncRequestFailed();
    return;
  }
  notifySyncRequestStarted();
};

export const getAllDevicesDataFromAPI = async () => {
  const response = await fetch('/api/devices/');
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    return;
  }
  const data = await response.json();
  data.forEach((device: DeviceObjectType) => (device.fetchedFromDb = true));
  return data;
};

export const postDeviceUpdate = async (data: PostData) =>
  fetch('/api/devices/', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      'Content-Type': 'application/json',
    },
  }).then(async (resp) => {
    if (!resp.ok) {
      console.error(resp.statusText); // eslint-disable-line no-console
      return [];
    }
    const data = await resp.json();
    return data;
  });

export const updateDeviceTags = async (device: DeviceObject, tags: number[]) => {
  const response = await fetch(`/api/devices/${device.mqtt_id}`, {
    method: 'PATCH',
    body: JSON.stringify({ tags }),
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    notifyTagsSaveFailed(device);
    throw new Error(response.statusText);
  }
  notifyTagsSaved(device);
  return response.json();
};

export const getAllDevicesDataFromAPIWithCallback = async (
  callback: (newDevice: DeviceObjectType | DeviceObjectType[]) => void
) => callback(await getAllDevicesDataFromAPI());

export const delayedGetAllDevicesDataFromAPIWithCallback = (
  callback: (newDevice: DeviceObjectType | DeviceObjectType[]) => void
) => setTimeout(async () => await getAllDevicesDataFromAPIWithCallback(callback), 4000);

export const getSingleDeviceWithPluginDataFromAPI = async (mqttId: number) => {
  const response = await fetch(`/api/devices/with_plugin_data/${mqttId}`);
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    return;
  }
  const data = await response.json();
  (data || []).forEach((device: DeviceObjectType) => (device.fetchedFromDb = true));
  return data;
};

export const delayedGetSingleDeviceWithPluginDataFromAPIWithCallback = (
  mqttId: number,
  callback: (newDevice: DeviceObjectType | DeviceObjectType[]) => void
) =>
  setTimeout(async () => {
    const data = await getSingleDeviceWithPluginDataFromAPI(mqttId);
    if (data) {
      callback(data);
    }
  }, 4000);

export const updateDeviceName = async (device: DeviceObject, name: string) => {
  const response = await fetch(`/api/devices/${device.mqtt_id}`, {
    method: 'PATCH',
    body: JSON.stringify({ name }),
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    notifyDeviceNameChangeFailed(device, name);
    throw new Error(response.statusText);
  }
  notifyDeviceNameChanged(device, name);
  return await response.json();
};

export const getAllTagsFromAPI = async () => {
  const response = await fetch('/api/tags/');
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    throw new Error(response.statusText);
  }
  return await response.json();
};

export const createNewTag = async (tagName: string) => {
  const response = await fetch('/api/tags/', {
    method: 'POST',
    body: JSON.stringify({ name: tagName }),
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    notifyTagCreateFailed(tagName);
    throw new Error(response.statusText);
  }
  const tagData = await response.json();
  notifyTagCreated(tagName);
  return tagData;
};

export const updateTag = async (name: string, id: number) => {
  const response = await fetch(`/api/tags/`, {
    method: 'PATCH',
    body: JSON.stringify({ name, id }),
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    console.error(response.statusText); // eslint-disable-line no-console
    notifyTagUpdateFailed(name);
    throw new Error(response.statusText);
  }
  const data = await response.json();
  notifyTagUpdated(name);
  return data;
};
