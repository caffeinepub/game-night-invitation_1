import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useSubmitResponse } from "../hooks/useQueries";

// --- Balloon component ---
const BALLOON_COLORS = [
  "#FF6B9D",
  "#FF8E6B",
  "#FFB347",
  "#A8E6CF",
  "#DDA0DD",
  "#87CEEB",
  "#FF69B4",
  "#98FB98",
  "#FFD700",
  "#FFA0C8",
];

interface BalloonProps {
  id: string;
  color: string;
  left: number;
  duration: number;
  delay: number;
  size: number;
  drift: number;
}

function Balloon({ color, left, duration, delay, size, drift }: BalloonProps) {
  return (
    <div
      className="balloon"
      style={
        {
          left: `${left}%`,
          "--duration": `${duration}s`,
          "--delay": `${delay}s`,
          "--drift": `${drift}px`,
        } as React.CSSProperties
      }
    >
      <div
        style={{
          width: `${size}px`,
          height: `${size * 1.2}px`,
          background: `radial-gradient(circle at 35% 35%, ${color}dd, ${color}88)`,
          borderRadius: "50% 50% 50% 50% / 55% 55% 45% 45%",
          position: "relative",
          boxShadow: `inset -4px -4px 8px rgba(0,0,0,0.1), 2px 2px 12px ${color}44`,
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: "-18px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "1px",
            height: "18px",
            background: "rgba(0,0,0,0.3)",
          }}
        />
      </div>
    </div>
  );
}

// --- Envelope SVG ---
function EnvelopeIllustration({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      viewBox="0 0 280 200"
      className="w-full h-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Envelope"
    >
      <title>Envelope</title>
      {/* Envelope body */}
      <rect
        x="10"
        y="60"
        width="260"
        height="130"
        rx="8"
        fill="#FFF0F3"
        stroke="#FFADC5"
        strokeWidth="2"
      />
      {/* Bottom fold lines */}
      <path
        d="M10 190 L140 120 L270 190"
        stroke="#FFADC5"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M10 60 L100 120 M270 60 L180 120"
        stroke="#FFADC5"
        strokeWidth="1.5"
      />
      {/* Wax seal */}
      {!isOpen && (
        <>
          <circle cx="140" cy="130" r="18" fill="#FF6B9D" opacity="0.9" />
          <text x="140" y="136" textAnchor="middle" fontSize="16" fill="white">
            ❤
          </text>
        </>
      )}
      {/* Flap */}
      <motion.path
        d={isOpen ? "M10 60 L140 10 L270 60 Z" : "M10 60 L140 130 L270 60 Z"}
        fill={isOpen ? "#FFE0EA" : "#FFD0E0"}
        stroke="#FFADC5"
        strokeWidth="2"
        animate={{
          d: isOpen ? "M10 60 L140 10 L270 60 Z" : "M10 60 L140 130 L270 60 Z",
        }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        style={{ transformOrigin: "140px 60px" }}
      />
    </svg>
  );
}

// --- Poll Option Card ---
interface PollOptionProps {
  emoji: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  "data-ocid": string;
}

function PollOption({
  emoji,
  label,
  selected,
  onClick,
  ...rest
}: PollOptionProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      {...rest}
      className={`relative flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl border-2 text-left transition-all ${
        selected
          ? "border-pink-400 bg-pink-50 shadow-soft"
          : "border-pink-200 bg-white/70 hover:border-pink-300 hover:bg-pink-50/50"
      }`}
    >
      <span className="text-2xl leading-none">{emoji}</span>
      <span
        className={`font-body font-medium text-sm ${
          selected ? "text-pink-700" : "text-foreground"
        }`}
      >
        {label}
      </span>
      <AnimatePresence>
        {selected && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="ml-auto text-pink-500 text-lg"
          >
            💗
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

const HEART_EMOJIS = ["💕", "❤️", "💖", "💝", "💗", "🩷"];
const HEART_COUNT = 12;

// --- Floating Hearts (after submit) ---
function FloatingHearts() {
  const heartData = useMemo(
    () =>
      Array.from({ length: HEART_COUNT }, (_, i) => ({
        id: `heart-${i}`,
        x: Math.random() * window.innerWidth,
        y: window.innerHeight + 20,
        targetX:
          Math.random() * window.innerWidth + (Math.random() - 0.5) * 200,
        scale: 0.8 + Math.random() * 0.6,
        duration: 2 + Math.random() * 1.5,
        delay: Math.random() * 0.8,
        emoji: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
      })),
    [],
  );

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {heartData.map((h) => (
        <motion.div
          key={h.id}
          initial={{ x: h.x, y: h.y, opacity: 1, scale: h.scale }}
          animate={{ y: -100, opacity: 0, x: h.targetX }}
          transition={{ duration: h.duration, delay: h.delay, ease: "easeOut" }}
          className="absolute text-2xl"
        >
          {h.emoji}
        </motion.div>
      ))}
    </div>
  );
}

const BALLOON_DATA: BalloonProps[] = Array.from({ length: 10 }, (_, i) => ({
  id: `balloon-${i}`,
  color: BALLOON_COLORS[i % BALLOON_COLORS.length],
  left: 5 + i * 9.5,
  duration: 10 + (i % 3) * 3,
  delay: -(i * 1.3),
  size: 32 + (i % 4) * 6,
  drift: (i % 2 === 0 ? 1 : -1) * (20 + (i % 3) * 15),
}));

// --- Main Page ---
export default function InvitationPage() {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [showPolls, setShowPolls] = useState(false);
  const [name, setName] = useState("");
  const [selectedGame, setSelectedGame] = useState("");
  const [selectedVoice, setSelectedVoice] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showHearts, setShowHearts] = useState(false);
  const pollRef = useRef<HTMLDivElement>(null);

  const submitMutation = useSubmitResponse();

  useEffect(() => {
    if (envelopeOpen && !showPolls) {
      const timer = setTimeout(() => setShowPolls(true), 800);
      return () => clearTimeout(timer);
    }
  }, [envelopeOpen, showPolls]);

  const canSubmit =
    name.trim().length > 0 &&
    selectedGame !== "" &&
    selectedVoice !== "" &&
    selectedTime !== "";

  const handleSubmit = async () => {
    if (!canSubmit) return;
    try {
      await submitMutation.mutateAsync({
        name: name.trim(),
        game: selectedGame,
        voiceChat: selectedVoice,
        time: selectedTime,
      });
      setSubmitted(true);
      setShowHearts(true);
      setTimeout(() => setShowHearts(false), 3000);
    } catch {
      toast.error("Oops! Something went wrong 🥺 Please try again.");
    }
  };

  const scrollToPolls = () => {
    pollRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const gameOptions = [
    { emoji: "♟️", label: "Chess", value: "Chess" },
    { emoji: "🎲", label: "Ludo", value: "Ludo" },
    { emoji: "🎮", label: "Any Roblox game", value: "Roblox" },
    { emoji: "✏️", label: "Scribble or something similar", value: "Scribble" },
  ];

  const voiceOptions = [
    { emoji: "📱", label: "Yes, on WhatsApp", value: "WhatsApp" },
    { emoji: "✈️", label: "Yes, on Telegram", value: "Telegram" },
    { emoji: "🔇", label: "No", value: "No" },
  ];

  const timeOptions = [
    { emoji: "🌙", label: "Between 10–11 PM", value: "10-11 PM" },
    { emoji: "🌙", label: "Between 11–12 PM", value: "11-12 PM" },
    { emoji: "🌙", label: "After 12 AM", value: "After 12 AM" },
    {
      emoji: "📸",
      label: "I will tell you in Instagram chat",
      value: "Instagram",
    },
  ];

  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{
        background:
          "linear-gradient(160deg, #FFE8EF 0%, #FFD6E7 35%, #FFE8F4 65%, #FFF0F5 100%)",
      }}
    >
      {/* Balloons */}
      {BALLOON_DATA.map((b) => (
        <Balloon key={b.id} {...b} />
      ))}

      {/* Decorative dots pattern */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,105,157,0.08) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <main className="relative z-10 flex flex-col items-center min-h-screen px-4 py-16">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <p className="font-script text-5xl md:text-6xl text-pink-500 mb-2">
            A Little Surprise
          </p>
          <p className="font-body text-muted-foreground text-sm tracking-widest uppercase">
            for Gunnu 💌
          </p>
        </motion.div>

        {/* Envelope Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col items-center w-full max-w-sm"
        >
          <div className="relative w-72 h-52">
            <EnvelopeIllustration isOpen={envelopeOpen} />

            {/* Letter content slides out */}
            <AnimatePresence>
              {envelopeOpen && (
                <motion.div
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: -10, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
                  className="absolute left-1/2 -translate-x-1/2"
                  style={{ top: "10px", zIndex: 20 }}
                >
                  <div
                    className="w-64 rounded-xl p-5 shadow-soft border border-pink-100"
                    style={{
                      background:
                        "linear-gradient(135deg, #FFFBF8 0%, #FFF5F7 100%)",
                    }}
                  >
                    <p className="font-script text-2xl text-pink-500 mb-3">
                      Hey Gunnu ❤️
                    </p>
                    <div className="font-body text-xs leading-relaxed text-foreground/80 space-y-2">
                      <p>It&apos;s me, Sushant, yours (huehuehue) 🫢</p>
                      <p>
                        As we talked on Friday about playing games on Sunday, I
                        thought I should organize it properly. So I made this
                        little invitation and a few questions to plan our game
                        night.
                      </p>
                      <p>
                        I hope you like this small surprise. Please answer the
                        questions below so we can decide everything and enjoy
                        playing together tonight.
                      </p>
                      <p>Inviting you with lots of love 💕</p>
                      <p className="font-script text-base text-pink-500 pt-1">
                        Yours, Sushant
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Open button */}
          <AnimatePresence mode="wait">
            {!envelopeOpen && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4, delay: 0.6 }}
                data-ocid="envelope.primary_button"
                onClick={() => setEnvelopeOpen(true)}
                className="mt-6 px-8 py-3.5 rounded-full font-body font-semibold text-white text-sm shadow-soft transition-all"
                style={{
                  background: "linear-gradient(135deg, #FF6B9D, #FF4D8A)",
                  boxShadow: "0 4px 20px rgba(255, 107, 157, 0.45)",
                }}
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 6px 28px rgba(255, 107, 157, 0.55)",
                }}
                whileTap={{ scale: 0.97 }}
              >
                Open the Letter 💌
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Scroll indicator */}
        <AnimatePresence>
          {envelopeOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.5 }}
              className="mt-64 flex flex-col items-center gap-2 cursor-pointer"
              onClick={scrollToPolls}
            >
              <p className="font-body text-sm text-pink-400 font-medium">
                Read this and scroll below ↓
              </p>
              <div className="bounce-arrow text-2xl">💝</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Poll Section */}
        <AnimatePresence>
          {showPolls && (
            <motion.div
              ref={pollRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="w-full max-w-md mt-16 space-y-8"
            >
              {/* Name input */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-soft border border-pink-100"
              >
                <label
                  htmlFor="name-input"
                  className="font-script text-xl text-pink-500 block mb-3"
                >
                  What&apos;s your name? 💕
                </label>
                <input
                  id="name-input"
                  data-ocid="invite.input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name here..."
                  className="w-full px-4 py-3 rounded-2xl border-2 border-pink-200 bg-pink-50/50 font-body text-sm text-foreground placeholder:text-pink-300 focus:outline-none focus:border-pink-400 transition-colors"
                />
              </motion.div>

              {/* Q1: Game */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-soft border border-pink-100"
              >
                <p className="font-display font-semibold text-foreground mb-1">
                  Question 1
                </p>
                <p className="font-body text-muted-foreground text-sm mb-4">
                  Which game would you like to play? 🎮
                </p>
                <div className="space-y-2.5">
                  {gameOptions.map((opt, idx) => (
                    <PollOption
                      key={opt.value}
                      emoji={opt.emoji}
                      label={opt.label}
                      selected={selectedGame === opt.value}
                      onClick={() => setSelectedGame(opt.value)}
                      data-ocid={`game.item.${idx + 1}`}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Q2: Voice */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-soft border border-pink-100"
              >
                <p className="font-display font-semibold text-foreground mb-1">
                  Question 2
                </p>
                <p className="font-body text-muted-foreground text-sm mb-4">
                  During the game, can we do voice chat? 🎙️
                </p>
                <div className="space-y-2.5">
                  {voiceOptions.map((opt, idx) => (
                    <PollOption
                      key={opt.value}
                      emoji={opt.emoji}
                      label={opt.label}
                      selected={selectedVoice === opt.value}
                      onClick={() => setSelectedVoice(opt.value)}
                      data-ocid={`voice.item.${idx + 1}`}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Q3: Time */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-soft border border-pink-100"
              >
                <p className="font-display font-semibold text-foreground mb-1">
                  Question 3
                </p>
                <p className="font-body text-muted-foreground text-sm mb-4">
                  What time would be good for playing? 🕙
                </p>
                <div className="space-y-2.5">
                  {timeOptions.map((opt, idx) => (
                    <PollOption
                      key={opt.value}
                      emoji={opt.emoji}
                      label={opt.label}
                      selected={selectedTime === opt.value}
                      onClick={() => setSelectedTime(opt.value)}
                      data-ocid={`time.item.${idx + 1}`}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Submit / Thank you */}
              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.div
                    key="submit"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="flex justify-center pb-4"
                  >
                    <motion.button
                      type="button"
                      data-ocid="invite.submit_button"
                      onClick={handleSubmit}
                      disabled={!canSubmit || submitMutation.isPending}
                      whileHover={canSubmit ? { scale: 1.05 } : {}}
                      whileTap={canSubmit ? { scale: 0.97 } : {}}
                      className={`px-10 py-4 rounded-full font-body font-semibold text-white text-base transition-all ${
                        canSubmit
                          ? "opacity-100 cursor-pointer"
                          : "opacity-50 cursor-not-allowed"
                      }`}
                      style={{
                        background: canSubmit
                          ? "linear-gradient(135deg, #FF6B9D, #E84393)"
                          : "linear-gradient(135deg, #FFB3CC, #FFB3CC)",
                        boxShadow: canSubmit
                          ? "0 4px 24px rgba(255, 107, 157, 0.5)"
                          : "none",
                      }}
                    >
                      {submitMutation.isPending
                        ? "Sending... 💌"
                        : "Send my answers 💕"}
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="thankyou"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
                    data-ocid="invite.success_state"
                    className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-soft border border-pink-200 text-center"
                  >
                    <p className="font-script text-3xl text-pink-500 mb-3">
                      Thank you! 🥹
                    </p>
                    <p className="font-body text-sm text-foreground/80 leading-relaxed">
                      Thank you for taking the time to answer these 🥹 I&apos;m
                      really looking forward to our game night.
                    </p>
                    <p className="mt-4 text-2xl">💕 🎮 💕</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-20 text-center space-y-3">
          <p className="font-body text-xs text-pink-300">
            Made with 💕 for a very special game night
          </p>
          <a
            href="/admin"
            data-ocid="nav.link"
            className="block font-body text-xs text-pink-200 hover:text-pink-400 transition-colors"
          >
            Admin
          </a>
          <p className="font-body text-xs text-pink-200">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-pink-400 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </main>

      {/* Floating hearts on submit */}
      {showHearts && <FloatingHearts />}
    </div>
  );
}
