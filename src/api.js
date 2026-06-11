import axios from 'axios'

const api = axios.create({
  baseURL: 'https://footballanalyticsbackend-production.up.railway.app',
})

export const getLeagues = () => api.get('/api/leagues')
export const getStandings = (leagueId) => api.get(`/api/standings/${leagueId}`)
export const getMatches = (leagueId) => api.get(`/api/matches/${leagueId}`)
export const getTopScorers = (leagueId) => api.get(`/api/analysis/top-scorers/${leagueId}`)
export const getTeamForm = (teamId) => api.get(`/api/analysis/form/${teamId}`)
export const getOutliers = (leagueId) => api.get(`/api/analysis/outliers/${leagueId}`)
export const searchTeams = (q) => api.get(`/api/analysis/teams/search?q=${q}`)
export const getTeamAnalysis = (teamId) => api.get(`/api/analysis/teams/${teamId}/analysis`)
export const getAllOutliers = () => api.get(`/api/analysis/outliers/all`)
export const searchPlayers = (q) => api.get(`/api/analysis/players/search?q=${q}`)
export const getPlayerAnalysis = (playerId) => api.get(`/api/analysis/players/${playerId}`)
export const getPlayerRankings = (season) => api.get(`/api/analysis/players/rankings?season=${season}`)