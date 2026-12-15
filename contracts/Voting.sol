// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Minimalist Blockchain Voting Smart Contract
 * @notice Transparent, immutable, tamper-proof student election system.
 * @dev Enforces lifecycle stages: NotStarted -> Active -> Ended.
 *      Integrates with voters.csv whitelist with roll number & wallet address verification.
 */
contract Voting {
    enum State { NotStarted, Active, Ended }

    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    struct Voter {
        bool authorized;
        bool voted;
        string name;
        string department;
        string rollNumber;
    }

    address public owner;
    string public electionName;
    State public state;
    
    mapping(address => Voter) public voters;
    Candidate[] public candidates;
    address[] public voterAddresses;

    event CandidateAdded(uint256 indexed candidateId, string name);
    event VoterAuthorized(address indexed voterAddress, string name, string department, string rollNumber);
    // Secret Ballot: emit voterAddress for turnout verification without linking to candidateId
    event VoteCast(address indexed voterAddress);
    event StateChanged(State newState);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only election owner can perform this action");
        _;
    }

    modifier inState(State _state) {
        require(state == _state, "Action not allowed in current election state");
        _;
    }

    constructor(string memory _electionName, string[] memory _initialCandidates) {
        owner = msg.sender;
        electionName = _electionName;
        state = State.Active; // Initialized to Active for instant voting readiness

        for (uint256 i = 0; i < _initialCandidates.length; i++) {
            candidates.push(Candidate({
                id: i,
                name: _initialCandidates[i],
                voteCount: 0
            }));
            emit CandidateAdded(i, _initialCandidates[i]);
        }
    }

    /**
     * @notice Adds a candidate dynamically (Admin only, allowed ONLY before voting starts)
     */
    function addCandidate(string memory _name) external onlyOwner inState(State.NotStarted) {
        require(bytes(_name).length > 0, "Candidate name cannot be empty");
        uint256 newId = candidates.length;
        candidates.push(Candidate({
            id: newId,
            name: _name,
            voteCount: 0
        }));
        emit CandidateAdded(newId, _name);
    }

    /**
     * @notice Authorizes a voter loaded from the voters.csv file
     */
    function authorizeVoter(
        string memory _rollNumber,
        address _voter,
        string memory _name,
        string memory _department
    ) public onlyOwner {
        require(_voter != address(0), "Invalid address");
        
        if (!voters[_voter].authorized) {
            voterAddresses.push(_voter);
        }

        voters[_voter].authorized = true;
        voters[_voter].name = _name;
        voters[_voter].department = _department;
        voters[_voter].rollNumber = _rollNumber;

        emit VoterAuthorized(_voter, _name, _department, _rollNumber);
    }

    /**
     * @notice Authorizes multiple voters in batch from CSV
     */
    function authorizeBatch(
        string[] memory _rollNumbers,
        address[] memory _voters,
        string[] memory _names,
        string[] memory _departments
    ) external onlyOwner {
        require(
            _voters.length == _names.length &&
            _names.length == _departments.length &&
            _departments.length == _rollNumbers.length,
            "Array lengths must match"
        );
        for (uint256 i = 0; i < _voters.length; i++) {
            authorizeVoter(_rollNumbers[i], _voters[i], _names[i], _departments[i]);
        }
    }

    /**
     * @notice Starts the voting process (Admin only)
     */
    function startVoting() external onlyOwner {
        require(state != State.Active, "Voting is already active");
        state = State.Active;
        emit StateChanged(State.Active);
    }

    /**
     * @notice Ends the voting process permanently and seals ballot results (Admin only)
     */
    function endVoting() external onlyOwner inState(State.Active) {
        state = State.Ended;
        emit StateChanged(State.Ended);
    }

    /**
     * @notice Casts a vote for a valid candidate
     * @param _candidateId Candidate ID from 0 to candidates.length - 1
     */
    function vote(uint256 _candidateId) public inState(State.Active) {
        require(voters[msg.sender].authorized, "Address is not authorized in voters.csv whitelist");
        require(!voters[msg.sender].voted, "Address has already cast a vote");
        require(_candidateId < candidates.length, "Invalid candidate ID selection");

        // Record turnout participation on-chain without linking choice to identity
        voters[msg.sender].voted = true;
        candidates[_candidateId].voteCount++;

        // Secret Ballot: emit only proof of vote without revealing candidate choice
        emit VoteCast(msg.sender);
    }

    /**
     * @notice Returns all candidate records
     */
    function getCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }

    /**
     * @notice Returns total number of candidates
     */
    function getCandidatesCount() public view returns (uint256) {
        return candidates.length;
    }

    /**
     * @notice Returns voter details including roll number (Candidate choice is secret and omitted)
     */
    function getVoter(address _voter) public view returns (
        bool authorized,
        bool voted,
        string memory name,
        string memory department,
        string memory rollNumber
    ) {
        Voter memory v = voters[_voter];
        return (v.authorized, v.voted, v.name, v.department, v.rollNumber);
    }

    /**
     * @notice Returns total voters registered
     */
    function getTotalVotersCount() public view returns (uint256) {
        return voterAddresses.length;
    }

    /**
     * @notice Returns the winning candidate details (Best called when State is Ended)
     */
    function getWinner() external view returns (uint256 winningId, string memory winningName, uint256 winningVoteCount) {
        require(candidates.length > 0, "No candidates registered");
        uint256 maxVotes = 0;
        uint256 leaderIndex = 0;
        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > maxVotes) {
                maxVotes = candidates[i].voteCount;
                leaderIndex = i;
            }
        }
        return (candidates[leaderIndex].id, candidates[leaderIndex].name, candidates[leaderIndex].voteCount);
    }
}
