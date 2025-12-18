import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Visibility, Assignment } from '@mui/icons-material';
import axios from '../utils/axiosConfig';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [authorities, setAuthorities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, issuesResponse] = await Promise.all([
        axios.get('/api/admin/dashboard'),
        axios.get('/api/issues'),
      ]);

      setStats(statsResponse.data.stats);
      setAuthorities(statsResponse.data.authorities);
      setIssues(issuesResponse.data.issues);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (issueId, authorityId) => {
    setAssigning({ ...assigning, [issueId]: true });

    try {
      await axios.post(`/api/admin/issues/${issueId}/assign`, {
        assignedTo: authorityId,
      });

      fetchDashboardData();
    } catch (error) {
      console.error('Error assigning issue:', error);
      alert('Failed to assign issue');
    } finally {
      setAssigning({ ...assigning, [issueId]: false });
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Admin Dashboard
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Issues
              </Typography>
              <Typography variant="h4">{stats?.total || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Pending
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats?.pending || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                In Progress
              </Typography>
              <Typography variant="h4" color="info.main">
                {stats?.in_progress || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Resolved
              </Typography>
              <Typography variant="h4" color="success.main">
                {stats?.resolved || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
        All Issues
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Reporter</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {issues.map((issue) => (
              <TableRow key={issue.id}>
                <TableCell>{issue.id}</TableCell>
                <TableCell>{issue.title}</TableCell>
                <TableCell>{issue.reporter_name}</TableCell>
                <TableCell>{issue.location}</TableCell>
                <TableCell>
                  <Box
                    component="span"
                    sx={{
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      bgcolor:
                        issue.status === 'pending'
                          ? 'warning.light'
                          : issue.status === 'in_progress'
                          ? 'info.light'
                          : 'success.light',
                      color: 'white',
                    }}
                  >
                    {issue.status.replace('_', ' ').toUpperCase()}
                  </Box>
                </TableCell>
                <TableCell>
                  {issue.assigned_authority_name || (
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                      <InputLabel>Assign To</InputLabel>
                      <Select
                        value=""
                        label="Assign To"
                        onChange={(e) => handleAssign(issue.id, e.target.value)}
                        disabled={assigning[issue.id]}
                      >
                        {authorities.map((auth) => (
                          <MenuItem key={auth.id} value={auth.id}>
                            {auth.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                </TableCell>
                <TableCell>
                  <Button
                    size="small"
                    startIcon={<Visibility />}
                    onClick={() => navigate(`/issues/${issue.id}`)}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default AdminDashboard;

