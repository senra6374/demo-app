import React from 'react';
import {
  Activity,
  Droplet,
  FlaskConical,
  HeartPulse,
  Microscope,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react-native';

interface CategoryIconProps {
  iconName: string;
  color: string;
  size?: number;
}

export function CategoryIcon({ iconName, color, size = 20 }: CategoryIconProps) {
  switch (iconName) {
    case 'Droplet':
      return <Droplet size={size} color={color} />;
    case 'FlaskConical':
      return <FlaskConical size={size} color={color} />;
    case 'Activity':
      return <Activity size={size} color={color} />;
    case 'HeartPulse':
      return <HeartPulse size={size} color={color} />;
    case 'Stethoscope':
      return <Stethoscope size={size} color={color} />;
    case 'Microscope':
      return <Microscope size={size} color={color} />;
    case 'ShieldCheck':
    default:
      return <ShieldCheck size={size} color={color} />;
  }
}
