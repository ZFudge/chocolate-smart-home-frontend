import { useContext, useEffect, useState } from 'react';
import { ActionIcon, Tooltip } from '@mantine/core';
import classes from '@/App.module.css';
import { ICON_SIZE, OFF_COLOR, ON_COLOR } from '@/constants';
import { IndexableObj, type DeviceObjectType } from '@/interfaces';
import {
  delayedGetSingleDeviceWithPluginDataFromAPIWithCallback,
  PostData,
  postDeviceUpdate,
} from '@/lib/api';
import { useDevicesStore } from '@/stores';
import { WebSocketContext } from '@/ws';

interface ToggleButtonProps {
  device: IndexableObj;
  indexableObject?: IndexableObj;
  Icon: React.ElementType;
  label: React.ReactNode;
  settingName: string;
}

const ToggleButton = ({ device, indexableObject, Icon, label, settingName }: ToggleButtonProps) => {
  const { websocket, online: wsOnline } = useContext(WebSocketContext);
  const { addDeviceData } = useDevicesStore();
  const [loading, setLoading] = useState(false);

  const getValue = () =>
    indexableObject
      ? indexableObject[settingName.toLowerCase()]
      : device[settingName.toLowerCase()];
  useEffect(() => setLoading(false), [getValue()]);

  const handleToggle = async (resendCurrentValue = false) => {
    setLoading(true);
    const data = {
      device_type_name: device.device_type_name,
      mqtt_id: device.mqtt_id,
      name: settingName.toLowerCase(),
      value: resendCurrentValue ? getValue() : !getValue(),
    } as PostData;
    if (wsOnline) {
      websocket?.current?.send(JSON.stringify(data));
    } else {
      const respData = await postDeviceUpdate(data);
      if (respData) {
        addDeviceData([respData as DeviceObjectType]);
      } else {
        delayedGetSingleDeviceWithPluginDataFromAPIWithCallback(device.mqtt_id, addDeviceData);
      }
    }
  };

  let mouseDown: boolean = false;
  let mouseDownHeldPastThreshold: boolean = false;
  let keyDown: boolean = false;
  let keyDownHeldPastThreshold: boolean = false;
  return (
    <Tooltip label={label}>
      <ActionIcon
        variant="outline"
        radius="xl"
        size="xl"
        onMouseDown={() => {
          mouseDown = true;
          setTimeout(() => {
            if (!mouseDown) {
              return;
            }
            // Resend the current value to the controller.
            // This is useful when a controller's current state is not being published,
            // but the controller is still connected to the network and is receiving messages. */
            handleToggle(true);
            mouseDownHeldPastThreshold = true;
          }, 2000);
        }}
        onKeyDown={(e) => {
          if (e.code !== 'NumpadEnter') {
            return;
          }
          keyDown = true;
          setTimeout(() => {
            if (!keyDown) {
              return;
            }
            // Resend the current value to the controller.
            // This is useful when a controller's current state is not being published,
            // but the controller is still connected to the network and is receiving messages. */
            handleToggle(true);
            keyDownHeldPastThreshold = true;
          }, 2000);
        }}
        onKeyUp={() => {
          if (keyDownHeldPastThreshold) {
            handleToggle();
          }
          keyDownHeldPastThreshold = false;
          keyDown = false;
        }}
        onMouseUp={() => {
          if (!mouseDownHeldPastThreshold) {
            handleToggle();
          }
          mouseDownHeldPastThreshold = false;
          mouseDown = false;
        }}
        color={getValue() ? ON_COLOR : OFF_COLOR}
        data-testid={`${device.mqtt_id}-${settingName.toLowerCase()}-toggle-button`}
        loading={loading}
        className={`${classes['fade-in']} ${classes['color-transition']} ${classes['theme-match']}`}
      >
        <Icon size={ICON_SIZE} />
      </ActionIcon>
    </Tooltip>
  );
};

export default ToggleButton;
