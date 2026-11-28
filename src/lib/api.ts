export type PostValue = number | boolean | string | string[];

export interface PostData {
  mqtt_id: number | number[];
  device_type_name: string;
  name: string;
  value: PostValue;
}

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
