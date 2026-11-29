import { useContext, useEffect, useState } from 'react';
import { ActionIcon, Tooltip } from '@mantine/core';
import classes from '@/App.module.css';
import { ICON_SIZE, OFF_COLOR, ON_COLOR } from '@/constants';
import { DeviceObjectType, IndexableObj } from '@/interfaces';
import { delayedGetAllDevicesDataFromAPIWithCallback, PostData, postDeviceUpdate } from '@/lib/api';
import { useDevicesStore } from '@/stores';
import { WebSocketContext } from '@/ws';

interface ToggleButtonMultipleProps {
  devices: IndexableObj[];
  indexableObject?: IndexableObj;
  settingName: string;
  label: React.ReactNode;
  Icon: React.ElementType;
  deviceTypeName: string;
}

const ToggleButtonMultiple = ({
  devices,
  indexableObject,
  settingName,
  label,
  Icon,
  deviceTypeName,
}: ToggleButtonMultipleProps) => {
  const { websocket, online: wsOnline } = useContext(WebSocketContext);
  const { addDeviceData } = useDevicesStore();
  const [isLoading, setIsLoading] = useState(false);

  const getValue = () =>
    indexableObject
      ? indexableObject[settingName.toLowerCase()]
      : devices[0][settingName.toLowerCase()];

  useEffect(() => setIsLoading(false), [getValue()]);

  if (!devices || !devices.length) {
    return null;
  }

  useEffect(() => setIsLoading(false), [getValue()]);

  const handleToggle = async () => {
    const data = {
      device_type_name: deviceTypeName,
      mqtt_id: devices.map((d: IndexableObj) => d.mqtt_id),
      name: settingName.toLowerCase(),
      value: !getValue(),
    } as PostData;
    if (wsOnline) {
      websocket?.current?.send(JSON.stringify(data));
    } else {
      const respData = await postDeviceUpdate(data);
      if (respData) {
        addDeviceData(respData as DeviceObjectType[]);
      } else {
        delayedGetAllDevicesDataFromAPIWithCallback(addDeviceData);
      }
    }
    setIsLoading(true);
  };

  return (
    <Tooltip label={label}>
      <ActionIcon
        variant="outline"
        radius="md"
        size="xl"
        onClick={handleToggle}
        color={getValue() ? OFF_COLOR : ON_COLOR}
        data-testid={`multiple-devices-${settingName.toLowerCase()}-toggle-button`}
        loading={isLoading}
        className={`${classes['fade-in']} ${classes['color-transition']} ${classes['theme-match']}`}
      >
        <Icon size={ICON_SIZE} />
      </ActionIcon>
    </Tooltip>
  );
};

export default ToggleButtonMultiple;
