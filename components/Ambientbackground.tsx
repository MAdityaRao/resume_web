export default function AmbientBackground() {
  return (
    <div className="fixed inset-0 z-[-10] overflow-hidden pointer-events-none bg-[#F7F7F2]">
      <div className="absolute -left-32 -top-28 h-[34rem] w-[34rem] rounded-full bg-[#D7D1FF]/60 blur-[110px]" />
      <div className="absolute -right-32 top-[24%] h-[30rem] w-[30rem] rounded-full bg-[#BFE5D5]/55 blur-[120px]" />
      <div className="absolute bottom-[-12rem] left-[35%] h-[28rem] w-[28rem] rounded-full bg-[#FFD7B8]/45 blur-[110px]" />
      <div className="absolute inset-0 opacity-[0.025] [background-image:radial-gradient(#1F2330_0.75px,transparent_0.75px)] [background-size:18px_18px]" />
    </div>
  );
}
