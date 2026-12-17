export function ElapsedDuration({ milliseconds }: { milliseconds: number }) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;
  return <span>{[hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')}</span>;
}
