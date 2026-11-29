import { useEffect, useState, type KeyboardEventHandler } from 'react';
import { IconType } from 'react-icons';
import { ActionIcon, Container, Flex, Popover, Text, Tooltip } from '@mantine/core';
import { useClickOutside, useDisclosure } from '@mantine/hooks';
import classes from '@/App.module.css';
import { ICON_SIZE } from '@/constants';
import { IndexableObj } from '@/interfaces';
import { useAppStore } from '@/stores';
import SliderForm from './SliderForm';

const PopoverSlider = ({
  Icon,
  device,
  name,
}: {
  Icon: IconType;
  device: IndexableObj;
  name: string;
}) => {
  const { color } = useAppStore();
  const [opened, { close, open }] = useDisclosure(false);
  const ref = useClickOutside(() => close());

  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => setIsLoading(false), [device]);

  const onKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        close();
        break;
      default:
        break;
    }
  };

  const LabelElement = (
    <Flex align="center" gap="xs">
      <Icon color={color} size={ICON_SIZE} />
      <Text>
        {name}: {device.plugin?.[name.toLowerCase() as keyof IndexableObj]}
      </Text>
    </Flex>
  );

  return (
    <Popover position="bottom" withArrow shadow="md" opened={opened}>
      <Popover.Target>
        <Tooltip label={LabelElement} withArrow>
          <ActionIcon
            onClick={open}
            size="xl"
            variant="outline"
            color={color}
            loading={isLoading}
            data-testid={`${device.mqtt_id}-${name.toLowerCase()}-popover-slider-button`}
            className={classes['theme-match']}
            loaderProps={{ color }}
          >
            <Icon size={ICON_SIZE} />
          </ActionIcon>
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown ref={ref} onKeyDown={onKeyDown}>
        <Container p="xs">
          <SliderForm
            device={device}
            name={name}
            Icon={Icon}
            close={close}
            setIsLoading={setIsLoading}
          />
        </Container>
      </Popover.Dropdown>
    </Popover>
  );
};

export default PopoverSlider;
