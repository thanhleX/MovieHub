'use client';

import { CloudflareVideoStatus, VideoSourceDto, VideoSourceType } from '@moviehub/shared';
import Hls from 'hls.js';
import { AlertCircle, Loader2, PlayCircle, Server } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface VideoPlayerProps {
  sources: VideoSourceDto[];
  title: string;
  posterUrl?: string | null;
}

export function VideoPlayer({ sources, title, posterUrl }: VideoPlayerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(sources[0]?.id ?? null);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const activeSource = sources.find((s) => s.id === selectedId) ?? sources[0] ?? null;
  const playbackUrl = activeSource?.playbackUrl ?? activeSource?.url ?? null;

  useEffect(() => {
    setPlayerError(null);
    const videoEl = videoRef.current;
    if (!videoEl || !activeSource || !playbackUrl) return;
    if (activeSource.type === VideoSourceType.EMBED) return;

    if (
      activeSource.type === VideoSourceType.CLOUDFLARE_STREAM &&
      activeSource.cloudflareStatus &&
      activeSource.cloudflareStatus !== CloudflareVideoStatus.READY
    ) {
      return;
    }

    const isHlsStream =
      activeSource.type === VideoSourceType.CLOUDFLARE_STREAM ||
      playbackUrl.toLowerCase().includes('.m3u8');

    let hls: Hls | null = null;

    if (isHlsStream) {
      if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true });
        hls.loadSource(playbackUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setPlayerError('Không thể tải luồng phát HLS. Vui lòng thử nguồn khác.');
          }
        });
      } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        videoEl.src = playbackUrl;
      } else {
        setPlayerError('Trình duyệt không hỗ trợ phát định dạng HLS.');
      }
    } else {
      videoEl.src = playbackUrl;
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
      videoEl.removeAttribute('src');
      videoEl.load();
    };
  }, [activeSource, playbackUrl]);

  if (sources.length === 0 || !activeSource) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border bg-zinc-950 p-6 text-center text-zinc-300">
        <PlayCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-sm">Tập phim này chưa có nguồn phát khả dụng.</p>
      </div>
    );
  }

  const isCloudflareProcessing =
    activeSource.type === VideoSourceType.CLOUDFLARE_STREAM &&
    activeSource.cloudflareStatus &&
    activeSource.cloudflareStatus !== CloudflareVideoStatus.READY;

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border bg-black">
        {isCloudflareProcessing ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-zinc-200">
            {activeSource.cloudflareStatus === CloudflareVideoStatus.ERROR ? (
              <>
                <AlertCircle className="h-10 w-10 text-destructive" />
                <p className="text-sm">Video Cloudflare Stream gặp lỗi khi xử lý.</p>
              </>
            ) : (
              <>
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-sm">
                  Video đang được Cloudflare Stream xử lý ({activeSource.cloudflareStatus})...
                </p>
              </>
            )}
          </div>
        ) : playerError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-zinc-200">
            <AlertCircle className="h-10 w-10 text-destructive" />
            <p className="text-sm">{playerError}</p>
          </div>
        ) : activeSource.type === VideoSourceType.EMBED && playbackUrl ? (
          <iframe
            src={playbackUrl}
            title={title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : playbackUrl ? (
          <video
            ref={videoRef}
            controls
            playsInline
            poster={posterUrl ?? undefined}
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
            Nguồn phát không có URL hợp lệ.
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Server className="h-3.5 w-3.5" />
          Nguồn phát:
        </span>
        {sources.map((src) => (
          <Button
            key={src.id}
            size="sm"
            variant={src.id === activeSource.id ? 'default' : 'outline'}
            onClick={() => setSelectedId(src.id)}
          >
            {src.label}
            <Badge variant="secondary" className="ml-1.5 px-1 py-0 text-[10px]">
              {src.type === VideoSourceType.CLOUDFLARE_STREAM
                ? 'CF'
                : src.type === VideoSourceType.EMBED
                  ? 'Embed'
                  : 'HLS/MP4'}
            </Badge>
          </Button>
        ))}
      </div>
    </div>
  );
}
