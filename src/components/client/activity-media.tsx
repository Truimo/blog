"use client";

import { type ComponentPropsWithoutRef, useLayoutEffect, useRef } from "react";

/**
 * Next.js Cache Components 使用 React <Activity> 将离开的路由以 display: none 保活；
 * 原生 <video>/<audio> 在隐藏时不会自动停播，需在 Effect cleanup 中暂停并保留播放进度。
 */
export function ActivityVideo(props: ComponentPropsWithoutRef<"video">) {
  const ref = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      el?.pause();
    };
  }, []);

  return <video ref={ref} {...props} />;
}

export function ActivityAudio(props: ComponentPropsWithoutRef<"audio">) {
  const ref = useRef<HTMLAudioElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      el?.pause();
    };
  }, []);

  return <audio ref={ref} {...props} />;
}
