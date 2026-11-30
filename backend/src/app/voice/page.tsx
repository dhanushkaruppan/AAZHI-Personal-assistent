'use client';

import React from 'react';
import { VoiceCallModal } from '@/components/VoiceCallModal';
import { useRouter } from 'next/navigation';

export default function VoicePage() {
  const router = useRouter();

  return (
    <div className="h-full flex flex-col justify-center items-center">
      <VoiceCallModal onEndCall={() => router.push('/')} />
    </div>
  );
}
