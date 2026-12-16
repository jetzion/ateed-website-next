const config = {
  default: {
    override: {
      wrapper: "aws-lambda-streaming" as const,
    },
  },
  // The image Lambda runs on Linux arm64. OpenNext's default (sharp 0.32)
  // downloads the binary for the build machine, so a Mac build shipped a
  // macOS sharp and every image was served unresized. sharp 0.34 picks its
  // binary package from npm's --os/--cpu/--libc flags instead.
  imageOptimization: {
    install: {
      packages: ["sharp@0.34.5"],
      os: "linux",
      arch: "arm64" as const,
      libc: "glibc" as const,
      additionalArgs: "--cpu=arm64",
    },
  },
};

export default config;
