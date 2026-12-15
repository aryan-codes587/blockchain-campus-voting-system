import { HardhatAccount } from "../types";

export const DEFAULT_HARDHAT_ACCOUNTS: HardhatAccount[] = [
  {
    index: 0,
    address: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
    privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
    label: "Account #0 (Alice Administrator - CO22D001)",
    balanceEth: "10000.0",
  },
  {
    index: 1,
    address: "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",
    privateKey: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
    label: "Account #1 (Bob Smith - CO22D002)",
    balanceEth: "10000.0",
  },
  {
    index: 2,
    address: "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc",
    privateKey: "0x5de4111ffa1a4f559232a03d018d82f292000e3145da2edd5a23d331e0515d9a",
    label: "Account #2 (Charlie Brown - CO22D003)",
    balanceEth: "10000.0",
  },
  {
    index: 3,
    address: "0x90f79bf6eb2c4f870365e785982e1f101e93b906",
    privateKey: "0x7c88242933516346651a32d36ab0615d4a7c38f707993a009d1f51309b0e02f2",
    label: "Account #3 (Diana Prince - CO22D004)",
    balanceEth: "10000.0",
  },
  {
    index: 4,
    address: "0x15d34aaf54267db7d7c367839aaf71a00a2c6a65",
    privateKey: "0x47e179ec197488593b12f4d3616564e12d454561e10d73d2c0e52700d6db0658",
    label: "Account #4 (Evan Wright - CO22D005)",
    balanceEth: "10000.0",
  },
  {
    index: 6,
    address: "0x23618e81e3f5cdfb7ee807456651b0299c63dd6f",
    privateKey: "0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97",
    label: "Account #6 (Aryan Lakhani - CO22D1)",
    balanceEth: "10000.0",
  },
  {
    index: 5,
    address: "0x9965507d1a55bcadf2da470d603292313570f282",
    privateKey: "0x8b3a3508013282d129d86a145800a16d61d17c051ec02b03f1aa25a209940173",
    label: "Account #5 (Unauthorized User / Not in CSV)",
    balanceEth: "10000.0",
  },
];
