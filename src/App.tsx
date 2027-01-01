import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppShell, createTheme, Flex, MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';

import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';

import {
  ColorThemePickerIcon,
  SyncDeviceDataButton,
  TagsButton,
  ThemeToggler,
  WebSocketConnectionIndicator,
} from '@/components';
import Router from './components/Router';
import {
  getAllDevicesDataFromAPIWithCallback,
  getRequestAllDeviceDataLastSentFromAPI,
} from './lib/api';
import { useDevicesStore } from './stores';
import { useWebsocket, WebSocketContext } from './ws';

// allow theme toggle cursor to be a pointer
const theme = createTheme({
  cursorType: 'pointer',
});

const App = () => {
  const wsContext = useWebsocket();
  const { addDeviceData, setRequestAllDeviceDataLastSent } = useDevicesStore();

  useEffect(() => {
    getAllDevicesDataFromAPIWithCallback(addDeviceData);

    getRequestAllDeviceDataLastSentFromAPI().then((data) => setRequestAllDeviceDataLastSent(data));

    const handleMessage = (msgEvent: MessageEvent) => {
      const data = JSON.parse(msgEvent.data);
      addDeviceData(data);
    };
    wsContext.connect(handleMessage);
    return () => {
      wsContext.websocket?.current?.close();
    };
  }, []);

  return (
    <MantineProvider theme={theme}>
      <BrowserRouter>
        <Notifications />
        <WebSocketContext.Provider value={wsContext}>
          <AppShell header={{ height: '5em' }} padding="md">
            <AppShell.Header
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1em',
              }}
            >
              <Flex gap="sm">
                <ColorThemePickerIcon />
                <SyncDeviceDataButton />
                <TagsButton />
              </Flex>
              <Flex gap="sm" align="center">
                <ThemeToggler />
                <WebSocketConnectionIndicator />
              </Flex>
            </AppShell.Header>
            <AppShell.Main>
              <Router />
            </AppShell.Main>
          </AppShell>
        </WebSocketContext.Provider>
      </BrowserRouter>
    </MantineProvider>
  );
};

export default App;
