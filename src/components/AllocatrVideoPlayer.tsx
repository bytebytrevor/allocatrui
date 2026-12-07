import {
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
    type KeyboardEvent,
} from "react";
import {
    CaptionsIcon,
    LoaderCircleIcon,
    MaximizeIcon,
    MinimizeIcon,
    PauseIcon,
    PlayIcon,
    Volume2Icon,
    VolumeXIcon,
} from "lucide-react";

type CaptionTrack = { src: string; language: string; label: string };
type Props = {
    src: string;
    title: string;
    poster?: string;
    sample?: boolean;
    compact?: boolean;
    captions?: CaptionTrack[];
};

const playerButton = [
    "inline-flex size-9 shrink-0 items-center justify-center rounded-md text-foreground",
    "transition-colors duration-200 ease-out hover:bg-surface-3 motion-reduce:transition-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
    "disabled:cursor-not-allowed disabled:text-muted-foreground",
].join(" ");

const seekStyle = [
    "relative z-10 m-0 h-6 w-full cursor-pointer appearance-none bg-transparent",
    "focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
    "disabled:cursor-default",
    "[&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:bg-transparent",
    "[&::-webkit-slider-thumb]:-mt-[3px] [&::-webkit-slider-thumb]:size-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-primary [&::-webkit-slider-thumb]:border-0",
    "[&::-moz-range-track]:h-1 [&::-moz-range-track]:bg-transparent",
    "[&::-moz-range-thumb]:size-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand-primary",
].join(" ");

const volumeStyle = [
    "relative z-10 m-0 h-6 w-full cursor-pointer appearance-none bg-transparent",
    "focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
    "[&::-webkit-slider-runnable-track]:h-0.5 [&::-webkit-slider-runnable-track]:bg-transparent",
    "[&::-webkit-slider-thumb]:-mt-[3px] [&::-webkit-slider-thumb]:size-2 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-brand-primary",
    "[&::-moz-range-track]:h-0.5 [&::-moz-range-track]:bg-transparent",
    "[&::-moz-range-thumb]:size-2 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand-primary",
].join(" ");

function formatTime(value: number) {
    const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// Keep independently mounted players from talking over one another.
let activeVideo: HTMLVideoElement | null = null;

/** Branded controls for direct video files. YouTube keeps its own player UI. */
export default function AllocatrVideoPlayer({
    src,
    title,
    poster,
    sample = false,
    compact = false,
    captions = [],
}: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const helpId = useId();
    const [playing, setPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [time, setTime] = useState(0);
    const [volume, setVolume] = useState(1);
    const [muted, setMuted] = useState(false);
    const [buffering, setBuffering] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    const [captionsOn, setCaptionsOn] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [controlsVisible, setControlsVisible] = useState(true);
    const [controlsHovered, setControlsHovered] = useState(false);
    const [controlsFocused, setControlsFocused] = useState(false);
    const progress =
        duration > 0 ? Math.min(100, Math.max(0, (time / duration) * 100)) : 0;
    const hideControls =
        fullscreen && playing && !controlsVisible && !error && !notice;

    const revealControls = useCallback(() => {
        if (idleTimer.current) clearTimeout(idleTimer.current);
        setControlsVisible(true);
        if (
            fullscreen &&
            playing &&
            !controlsHovered &&
            !controlsFocused &&
            !error &&
            !notice
        ) {
            idleTimer.current = setTimeout(
                () => setControlsVisible(false),
                2500,
            );
        }
    }, [fullscreen, playing, controlsHovered, controlsFocused, error, notice]);

    useEffect(() => {
        revealControls();
        return () => {
            if (idleTimer.current) clearTimeout(idleTimer.current);
        };
    }, [revealControls]);

    useEffect(() => {
        const video = videoRef.current;
        const updateFullscreen = () =>
            setFullscreen(document.fullscreenElement === rootRef.current);
        document.addEventListener("fullscreenchange", updateFullscreen);
        return () => {
            document.removeEventListener("fullscreenchange", updateFullscreen);
            if (activeVideo === video) activeVideo = null;
        };
    }, []);

    async function togglePlayback() {
        const video = videoRef.current;
        if (!video || error) return;
        if (!video.paused) {
            video.pause();
            return;
        }
        try {
            if (video.ended) video.currentTime = 0;
            await video.play();
        } catch (cause) {
            if (cause instanceof DOMException && cause.name === "AbortError")
                return;
            setError("This video could not be played.");
        }
    }

    function seek(value: number) {
        const video = videoRef.current;
        if (!video || !Number.isFinite(video.duration)) return;
        video.currentTime = Math.min(video.duration, Math.max(0, value));
        setTime(video.currentTime);
    }

    function changeVolume(value: number) {
        const video = videoRef.current;
        if (!video) return;
        video.volume = Math.min(1, Math.max(0, value));
        video.muted = video.volume === 0;
    }

    function toggleMute() {
        const video = videoRef.current;
        if (!video) return;
        if (video.muted || video.volume === 0) {
            if (video.volume === 0) video.volume = 0.5;
            video.muted = false;
        } else video.muted = true;
    }

    async function toggleFullscreen() {
        setNotice("");
        try {
            if (document.fullscreenElement === rootRef.current)
                await document.exitFullscreen();
            else if (rootRef.current?.requestFullscreen)
                await rootRef.current.requestFullscreen();
            else {
                const video = videoRef.current as
                    | (HTMLVideoElement & {
                          webkitEnterFullscreen?: () => void;
                      })
                    | null;
                if (video?.webkitEnterFullscreen) video.webkitEnterFullscreen();
                else setNotice("Fullscreen is unavailable in this browser.");
            }
        } catch {
            setNotice(
                "Fullscreen is unavailable here. You can open the video in a new tab.",
            );
        }
    }

    function toggleCaptions() {
        const video = videoRef.current;
        if (!video) return;
        const next = !captionsOn;
        for (let i = 0; i < video.textTracks.length; i++)
            video.textTracks[i].mode = next && i === 0 ? "showing" : "hidden";
        setCaptionsOn(next);
    }

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (
            event.target instanceof Element &&
            event.target.closest("button, input, a")
        )
            return;
        const key = event.key.toLowerCase();
        if (
            ![
                " ",
                "k",
                "m",
                "f",
                "arrowleft",
                "arrowright",
                "arrowup",
                "arrowdown",
                "home",
                "end",
            ].includes(key)
        )
            return;
        event.preventDefault();
        if (event.repeat && [" ", "k", "m", "f"].includes(key)) return;
        if (key === " " || key === "k") void togglePlayback();
        else if (key === "m") toggleMute();
        else if (key === "f") void toggleFullscreen();
        else if (key === "arrowleft") seek(time - 5);
        else if (key === "arrowright") seek(time + 5);
        else if (key === "arrowup") changeVolume(volume + 0.1);
        else if (key === "arrowdown") changeVolume(volume - 0.1);
        else if (key === "home") seek(0);
        else if (key === "end") seek(duration);
    }

    return (
        <div className="relative isolate rounded-xl border border-border/40 dark:border-transparent after:pointer-events-none after:absolute after:-inset-px after:z-10 after:rounded-[inherit] after:content-[''] dark:after:border dark:after:border-[color-mix(in_srgb,var(--foreground)_8%,var(--background))]">
            <div
                ref={rootRef}
                role="group"
                aria-label={`Video player: ${title}`}
                aria-describedby={helpId}
                tabIndex={0}
                onKeyDown={onKeyDown}
                onKeyDownCapture={revealControls}
                onPointerMove={revealControls}
                onPointerDown={revealControls}
                className={`dark relative isolate min-w-0 overflow-hidden bg-background text-foreground [color-scheme:dark] [font-family:var(--font-primary,inherit)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${fullscreen ? "flex h-full w-full flex-col rounded-none border-0" : "rounded-[11px]"} ${hideControls ? "cursor-none" : ""}`}
            >
                <p id={helpId} className="sr-only">
                    Space or K: play or pause. Left and right: seek five
                    seconds. Up and down: adjust volume. M: mute. F: fullscreen.
                </p>
                <div
                    className={`relative min-w-0 bg-background ${fullscreen ? "min-h-0 flex-1" : "aspect-video"}`}
                >
                    <video
                        ref={videoRef}
                        src={src}
                        poster={poster}
                        aria-label={title}
                        playsInline
                        preload="metadata"
                        className="absolute inset-0 h-full w-full object-contain"
                        onClick={() => void togglePlayback()}
                        onLoadedMetadata={(event) => {
                            const value = event.currentTarget.duration;
                            setDuration(Number.isFinite(value) ? value : 0);
                        }}
                        onTimeUpdate={(event) =>
                            setTime(event.currentTarget.currentTime)
                        }
                        onPlay={(event) => {
                            if (
                                activeVideo &&
                                activeVideo !== event.currentTarget
                            )
                                activeVideo.pause();
                            activeVideo = event.currentTarget;
                            setPlaying(true);
                        }}
                        onPlaying={() => setBuffering(false)}
                        onPause={() => {
                            setPlaying(false);
                            setBuffering(false);
                        }}
                        onEnded={() => {
                            setPlaying(false);
                            setBuffering(false);
                        }}
                        onWaiting={() => setBuffering(true)}
                        onCanPlay={() => setBuffering(false)}
                        onVolumeChange={(event) => {
                            setVolume(event.currentTarget.volume);
                            setMuted(event.currentTarget.muted);
                        }}
                        onError={() =>
                            setError("This video could not be loaded.")
                        }
                    >
                        {captions.map((track) => (
                            <track
                                key={track.src}
                                kind="captions"
                                src={track.src}
                                srcLang={track.language}
                                label={track.label}
                            />
                        ))}
                        Your browser does not support video.{" "}
                        <a href={src}>Open video</a>.
                    </video>
                    {sample && !playing && (
                        <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-background px-2 py-1 text-xs text-muted-foreground">
                            Preview clip
                        </span>
                    )}
                    {!playing && !error && (
                        <button
                            type="button"
                            aria-label={`Play ${title}`}
                            onClick={() => void togglePlayback()}
                            className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg bg-brand-primary text-[color:var(--brand-charcoal)] transition-colors duration-200 ease-out hover:bg-[color-mix(in_srgb,var(--brand-primary)_95%,var(--brand-charcoal))] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary motion-reduce:transition-none sm:size-14"
                        >
                            <PlayIcon
                                size={21}
                                fill="currentColor"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </button>
                    )}
                    {playing && buffering && (
                        <LoaderCircleIcon
                            size={26}
                            aria-label="Buffering"
                            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin text-brand-primary motion-reduce:animate-none"
                        />
                    )}
                    {error && (
                        <div
                            role="alert"
                            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background p-5 text-center text-sm"
                        >
                            <p>{error}</p>
                            <a
                                href={src}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-sm text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                            >
                                Open video
                            </a>
                        </div>
                    )}
                </div>
                <div
                    onPointerEnter={() => setControlsHovered(true)}
                    onPointerLeave={() => setControlsHovered(false)}
                    onFocusCapture={(event) => {
                        revealControls();
                        if (event.target.matches(":focus-visible"))
                            setControlsFocused(true);
                    }}
                    onBlurCapture={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget))
                            setControlsFocused(false);
                    }}
                    className={`shrink-0 bg-surface-1 px-3 pb-2 transition-opacity duration-200 motion-reduce:transition-none sm:px-4 ${fullscreen ? "absolute inset-x-0 bottom-0 z-20" : ""} ${hideControls ? "pointer-events-none opacity-0" : "opacity-100"}`}
                >
                    <div className="relative flex h-6 items-center">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 h-1 overflow-hidden rounded-full bg-surface-3"
                        >
                            <div
                                className="h-full bg-brand-primary"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={duration || 1}
                            step={0.1}
                            value={Math.min(time, duration || 1)}
                            disabled={!duration || Boolean(error)}
                            onChange={(event) =>
                                seek(event.currentTarget.valueAsNumber)
                            }
                            aria-label={`Seek ${title}`}
                            aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
                            className={seekStyle}
                        />
                    </div>
                    <div className="flex min-w-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={() => void togglePlayback()}
                            disabled={Boolean(error)}
                            aria-label={playing ? "Pause" : "Play"}
                            title={playing ? "Pause" : "Play"}
                            className={playerButton}
                        >
                            {playing ? (
                                <PauseIcon
                                    size={16}
                                    fill="currentColor"
                                    aria-hidden="true"
                                />
                            ) : (
                                <PlayIcon
                                    size={16}
                                    fill="currentColor"
                                    aria-hidden="true"
                                />
                            )}
                        </button>
                        <span
                            aria-hidden="true"
                            className="ml-1 whitespace-nowrap text-xs tabular-nums text-muted-foreground"
                        >
                            {formatTime(time)} <span className="mx-0.5">/</span>{" "}
                            {formatTime(duration)}
                        </span>
                        <span className="min-w-0 flex-1" />
                        {captions.length > 0 && (
                            <button
                                type="button"
                                onClick={toggleCaptions}
                                aria-pressed={captionsOn}
                                aria-label={
                                    captionsOn
                                        ? "Turn captions off"
                                        : "Turn captions on"
                                }
                                className={playerButton}
                            >
                                <CaptionsIcon size={17} aria-hidden="true" />
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={toggleMute}
                            aria-label={
                                muted || volume === 0 ? "Unmute" : "Mute"
                            }
                            title={muted || volume === 0 ? "Unmute" : "Mute"}
                            className={playerButton}
                        >
                            {muted || volume === 0 ? (
                                <VolumeXIcon size={17} aria-hidden="true" />
                            ) : (
                                <Volume2Icon size={17} aria-hidden="true" />
                            )}
                        </button>
                        {!compact && (
                            <div className="relative mx-2 hidden h-6 w-14 shrink-0 items-center sm:flex">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 h-0.5 overflow-hidden rounded-full bg-surface-3"
                                >
                                    <div
                                        className="h-full bg-brand-primary"
                                        style={{
                                            width: `${(muted ? 0 : volume) * 100}%`,
                                        }}
                                    />
                                </div>
                                <input
                                    type="range"
                                    min={0}
                                    max={1}
                                    step={0.05}
                                    value={muted ? 0 : volume}
                                    onChange={(event) =>
                                        changeVolume(
                                            event.currentTarget.valueAsNumber,
                                        )
                                    }
                                    aria-label={`Volume for ${title}`}
                                    aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)} percent`}
                                    className={volumeStyle}
                                />
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => void toggleFullscreen()}
                            aria-label={
                                fullscreen
                                    ? "Exit fullscreen"
                                    : "Enter fullscreen"
                            }
                            title={
                                fullscreen ? "Exit fullscreen" : "Fullscreen"
                            }
                            className={playerButton}
                        >
                            {fullscreen ? (
                                <MinimizeIcon size={17} aria-hidden="true" />
                            ) : (
                                <MaximizeIcon size={17} aria-hidden="true" />
                            )}
                        </button>
                    </div>
                    {notice && (
                        <p
                            role="status"
                            className="pb-2 text-xs leading-5 text-muted-foreground"
                        >
                            {notice}{" "}
                            <a
                                href={src}
                                target="_blank"
                                rel="noreferrer"
                                className="text-brand-primary underline underline-offset-2"
                            >
                                Open video
                            </a>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
