import { useContext } from 'react';
import { Button, Flex, FocusTrap, Modal } from '@mantine/core';
import { delayedGetAllDevicesDataFromAPIWithCallback, postDeviceUpdate } from '@/lib/api';
import { useAppStore, useDevicesStore } from '@/stores';
import { WebSocketContext } from '@/ws';
import { NeoPixelObject, PaletteFormValuesType } from '../interfaces';
import useNeoPixelStore from '../useNeoPixelStore';
import Header from './Header';
import PaletteDisplay from './PaletteDisplay';
import { PaletteFormProvider, usePaletteForm } from './PaletteForm';
import PalettePresets from './presets/PalettePresets';
import SavePalette from './SavePalette';

const PaletteModalMultiple = () => {
  const { websocket, online: wsOnline } = useContext(WebSocketContext);
  const { color } = useAppStore();
  const { addDeviceData } = useDevicesStore();
  const { selectedPaletteDevices, neoPixelDevices, setSelectedPaletteDevices } = useNeoPixelStore();
  const devices = (selectedPaletteDevices as number[]).map(
    (mqtt_id) => neoPixelDevices[mqtt_id] as NeoPixelObject
  );

  const form = usePaletteForm({
    initialValues: devices[0].plugin?.palette.reduce(
      (acc: PaletteFormValuesType, color: string, i: number): PaletteFormValuesType => ({
        ...acc,
        [`${i}-color`]: color,
      }),
      {} as PaletteFormValuesType
    ),
  });

  const handleSubmit = async (values: typeof form.values) => {
    const data = {
      mqtt_id: devices.map(({ mqtt_id }) => mqtt_id),
      name: 'palette',
      device_type_name: 'neo_pixel',
      value: Object.values(values),
    };
    if (wsOnline) {
      websocket?.current?.send(JSON.stringify(data));
    } else {
      await postDeviceUpdate(data);
      delayedGetAllDevicesDataFromAPIWithCallback(addDeviceData);
    }
    setSelectedPaletteDevices(null);
  };

  const close = () => setSelectedPaletteDevices(null);

  return (
    <PaletteFormProvider form={form}>
      <Modal
        opened
        onClose={close}
        title={<Header devices={devices} />}
        withCloseButton={false}
        centered
        data-testid="palette-multiple-modal"
        styles={{
          header: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2em 2em 0 2em',
          },
          body: {
            padding: '2em',
          },
        }}
      >
        <form onSubmit={form.onSubmit((values) => handleSubmit(values))}>
          <FocusTrap.InitialFocus />
          <Flex direction="column" gap="md">
            <Flex align="flex-end" justify="space-between" gap="md">
              <PalettePresets />
              <SavePalette />
            </Flex>
            <Flex direction="column">
              <PaletteDisplay />
            </Flex>
            <Flex justify="space-between">
              <Button
                type="submit"
                color={color}
                data-testid="palette-multiple-modal-submit-button"
              >
                Submit
              </Button>
              <Button
                onClick={form.reset}
                variant="default"
                data-testid="palette-multiple-modal-reset-button"
              >
                Reset
              </Button>
              <Button
                variant="default"
                onClick={close}
                data-testid="palette-multiple-modal-cancel-button"
              >
                Cancel
              </Button>
            </Flex>
          </Flex>
        </form>
      </Modal>
    </PaletteFormProvider>
  );
};

export default PaletteModalMultiple;
