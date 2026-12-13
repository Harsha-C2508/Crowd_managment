import { useState } from 'react';
import { TextInput } from '@mantine/core';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
import '../../styles/OutlinedInput.css';

interface Props {
  label: string;
  required?: boolean;
  isPassword?: boolean;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}

const outlinedStyles = {
  root: { position: 'relative' as const },
  required: { color: '#0D0D0DE5' },
  label: {
    position: 'absolute' as const,
    top: -10,
    left: 10,
    zIndex: 1,
    background: '#fff',
    padding: '0 4px',
    fontFamily: "'IBM Plex Sans', sans-serif",
    fontWeight: 500,
    fontSize: '12px',
    lineHeight: '24px',
    letterSpacing: '-0.44px',
    color: '#0D0D0DE5',
  },
  input: {
    height: 44,
    borderRadius: 0,
    border: '1px solid #c4c4c4',
    fontFamily: "'IBM Plex Sans', sans-serif",
    fontSize: 14,
    paddingLeft: 12,
    paddingRight: 12,
  },
};

export default function OutlinedInput({
  label,
  required,
  isPassword = false,
  value,
  onChange,
  autoComplete,
}: Props) {
  const [visible, setVisible] = useState(false);

  const displayValue = isPassword && !visible ? '*'.repeat(value.length) : value;

  const handleChange = (val: string) => {
    if (isPassword && !visible) {
      const newLen = val.length;
      const oldLen = value.length;
      if (newLen > oldLen) {
        onChange(value + val.slice(oldLen));
      } else {
        onChange(value.slice(0, newLen));
      }
    } else {
      onChange(val);
    }
  };

  return (
    <TextInput
      label={label}
      withAsterisk={required}
      value={displayValue}
      onChange={(e) => handleChange(e.currentTarget.value)}
      autoComplete={autoComplete}
      styles={outlinedStyles}
      rightSection={
        isPassword ? (
          <button
            type="button"
            className="outlined-toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <IconEyeOff size={20} /> : <IconEye size={20} />}
          </button>
        ) : undefined
      }
    />
  );
}
