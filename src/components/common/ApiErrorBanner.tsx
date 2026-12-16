import { Alert, Group, Button, Text } from '@mantine/core';
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react';

interface Props {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function ApiErrorBanner({ message, onRetry, onDismiss }: Props) {
  return (
    <Alert
      icon={<IconAlertTriangle size={18} />}
      color="red"
      variant="light"
      radius="md"
      withCloseButton={!!onDismiss}
      onClose={onDismiss}
      styles={{
        root: { border: '1px solid var(--mantine-color-red-2)' },
        message: { width: '100%' },
      }}
    >
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Text size="sm" c="red.8">{message}</Text>
        {onRetry && (
          <Button
            size="xs"
            variant="subtle"
            color="red"
            leftSection={<IconRefresh size={14} />}
            onClick={onRetry}
            style={{ flexShrink: 0 }}
          >
            Retry
          </Button>
        )}
      </Group>
    </Alert>
  );
}
