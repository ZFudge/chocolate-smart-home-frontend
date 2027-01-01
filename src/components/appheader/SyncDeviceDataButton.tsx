import { useContext } from 'react';
import { FaSyncAlt } from 'react-icons/fa';
import { ActionIcon, Tooltip } from '@mantine/core';
import { ICON_SIZE } from '@/constants';
import { broadcastRequestDevicesState, getAllDevicesDataFromAPIWithCallback } from '@/lib/api';
import { useDevicesStore } from '@/stores';
import { WebSocketContext } from '@/ws';

const SyncDeviceDataButton = () => {
  const { addDeviceData, setRequestAllDeviceDataLastSent } = useDevicesStore();
  const { online: wsOnline } = useContext(WebSocketContext);

  const getRequest = () => getAllDevicesDataFromAPIWithCallback(addDeviceData);

  const onClick = async () => {
    setRequestAllDeviceDataLastSent(new Date().toISOString());
    if (wsOnline) {
      await broadcastRequestDevicesState();
    } else {
      await getRequest();
    }
  };

  return (
    <Tooltip label="Sync Device Data">
      <ActionIcon
        variant="transparent"
        data-testid="sync-data-button"
        color="gray"
        size="xl"
        onClick={onClick}
      >
        <FaSyncAlt size={ICON_SIZE} />
      </ActionIcon>
    </Tooltip>
  );
};

export default SyncDeviceDataButton;
