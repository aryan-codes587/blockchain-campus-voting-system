import { ethers } from "ethers";
import { Candidate, ElectionStage, HardhatAccount } from "../types";
import defaultContractData from "../contracts/contractData.json";

export interface Web3Status {
  connected: boolean;
  mode: "hardhat-localhost" | "simulated";
  chainId?: number;
  contractAddress: string;
  errorMessage?: string;
}

export class Web3Service {
  private static instance: Web3Service;
  private hardhatRpcUrl = "http://127.0.0.1:8545";
  public contractAddress: string;
  public contractAbi: any[];

  private constructor() {
    this.contractAddress = defaultContractData.address || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    this.contractAbi = defaultContractData.abi || [];
  }

  public static getInstance(): Web3Service {
    if (!Web3Service.instance) {
      Web3Service.instance = new Web3Service();
    }
    return Web3Service.instance;
  }

  /**
   * Updates contract configuration dynamically (e.g., if re-deployed)
   */
  public updateContractConfig(address: string, abi?: any[]) {
    if (address && ethers.isAddress(address)) {
      this.contractAddress = address;
    }
    if (abi && abi.length > 0) {
      this.contractAbi = abi;
    }
  }

  /**
   * Checks whether local Hardhat RPC node (31337) is available
   */
  public async getBlockchainStatus(): Promise<Web3Status> {
    const isRemoteHttps =
      typeof window !== "undefined" &&
      window.location.protocol === "https:" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1";

    if (!isRemoteHttps) {
      try {
        const rpcProvider = new ethers.JsonRpcProvider(this.hardhatRpcUrl, undefined, {
          staticNetwork: true,
        });
        const network = await Promise.race([
          rpcProvider.getNetwork(),
          new Promise<null>((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1000)),
        ]);

        if (network) {
          return {
            connected: true,
            mode: "hardhat-localhost",
            chainId: Number(network.chainId),
            contractAddress: this.contractAddress,
          };
        }
      } catch {
        // Local node not running
      }
    }

    return {
      connected: false,
      mode: "simulated",
      contractAddress: this.contractAddress,
      errorMessage: "Hardhat node not detected. Running in zero-setup simulation mode.",
    };
  }

  private async getReadProvider(mode: Web3Status["mode"]): Promise<ethers.Provider | null> {
    if (mode === "hardhat-localhost") {
      return new ethers.JsonRpcProvider(this.hardhatRpcUrl);
    }
    return null;
  }

  /**
   * Gets a signer using a Hardhat local account connected to local RPC
   */
  public async getSigner(account?: HardhatAccount): Promise<ethers.Signer | null> {
    if (account && account.privateKey) {
      try {
        const provider = new ethers.JsonRpcProvider(this.hardhatRpcUrl);
        return new ethers.Wallet(account.privateKey, provider);
      } catch {
        return null;
      }
    }

    return null;
  }

  /**
   * Reads on-chain candidate registry and live vote counts from Solidity contract
   */
  public async fetchCandidates(): Promise<Candidate[] | null> {
    try {
      const status = await this.getBlockchainStatus();
      if (!status.connected) return null;

      const provider = await this.getReadProvider(status.mode);
      if (!provider) return null;

      const contract = new ethers.Contract(this.contractAddress, this.contractAbi, provider);

      const rawCandidates = await contract.getCandidates();
      return rawCandidates.map((c: any) => ({
        id: Number(c.id),
        name: c.name,
        voteCount: Number(c.voteCount),
      }));
    } catch (err) {
      console.warn("Could not read candidates from on-chain contract:", err);
      return null;
    }
  }

  /**
   * Reads on-chain election state: 0 = not_started, 1 = active, 2 = ended
   */
  public async fetchElectionStage(): Promise<ElectionStage | null> {
    try {
      const status = await this.getBlockchainStatus();
      if (!status.connected) return null;

      const provider = await this.getReadProvider(status.mode);
      if (!provider) return null;

      const contract = new ethers.Contract(this.contractAddress, this.contractAbi, provider);

      const rawState = await contract.state();
      const stateIndex = Number(rawState);
      if (stateIndex === 0) return "not_started";
      if (stateIndex === 1) return "active";
      if (stateIndex === 2) return "ended";
      return "active";
    } catch {
      return null;
    }
  }

  /**
   * Reads voter status directly from Solidity contract mapping: `voters(address)` (Secret ballot compliant: returns participation status only)
   */
  public async fetchVoterStatus(address: string): Promise<{ authorized: boolean; voted: boolean } | null> {
    try {
      const status = await this.getBlockchainStatus();
      if (!status.connected || !ethers.isAddress(address)) return null;

      const provider = await this.getReadProvider(status.mode);
      if (!provider) return null;

      const contract = new ethers.Contract(this.contractAddress, this.contractAbi, provider);

      const voter = await contract.getVoter(address);
      return {
        authorized: Boolean(voter[0]),
        voted: Boolean(voter[1]),
      };
    } catch {
      return null;
    }
  }

  /**
   * Casts a real vote transaction on the Solidity smart contract
   */
  public async castVote(
    candidateId: number,
    account: HardhatAccount
  ): Promise<{ hash: string; blockNumber: number; gasUsed: string } | null> {
    try {
      const signer = await this.getSigner(account);
      if (!signer) return null;

      const contract = new ethers.Contract(this.contractAddress, this.contractAbi, signer);
      const tx = await contract.vote(candidateId);
      const receipt = await tx.wait();

      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (err: any) {
      console.warn("On-chain vote transaction failed:", err);
      throw err;
    }
  }

  /**
   * Starts election on-chain (Admin only)
   */
  public async startElection(adminAccount: HardhatAccount): Promise<{ hash: string; blockNumber: number; gasUsed: string } | null> {
    try {
      const signer = await this.getSigner(adminAccount);
      if (!signer) return null;

      const contract = new ethers.Contract(this.contractAddress, this.contractAbi, signer);
      const tx = await contract.startVoting();
      const receipt = await tx.wait();

      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (err) {
      console.warn("On-chain startVoting failed:", err);
      throw err;
    }
  }

  /**
   * Ends election on-chain (Admin only)
   */
  public async endElection(adminAccount: HardhatAccount): Promise<{ hash: string; blockNumber: number; gasUsed: string } | null> {
    try {
      const signer = await this.getSigner(adminAccount);
      if (!signer) return null;

      const contract = new ethers.Contract(this.contractAddress, this.contractAbi, signer);
      const tx = await contract.endVoting();
      const receipt = await tx.wait();

      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (err) {
      console.warn("On-chain endVoting failed:", err);
      throw err;
    }
  }

  /**
   * Adds candidate on-chain (Admin only)
   */
  public async addCandidate(name: string, adminAccount: HardhatAccount): Promise<{ hash: string; blockNumber: number; gasUsed: string } | null> {
    try {
      const signer = await this.getSigner(adminAccount);
      if (!signer) return null;

      const contract = new ethers.Contract(this.contractAddress, this.contractAbi, signer);
      const tx = await contract.addCandidate(name);
      const receipt = await tx.wait();

      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (err) {
      console.warn("On-chain addCandidate failed:", err);
      throw err;
    }
  }
}

export const web3Service = Web3Service.getInstance();
