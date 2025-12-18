import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Box,
  CircularProgress,
} from '@mui/material';
import { Add, Visibility } from '@mui/icons-material';
import axios from '../utils/axiosConfig';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const response = await axios.get('/api/issues');
      setIssues(response.data.issues);
    } catch (error) {
      console.error('Error fetching issues:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'in_progress':
        return 'info';
      case 'resolved':
        return 'success';
      default:
        return 'default';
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {user?.role === 'citizen' ? 'My Reported Issues' : 'All Issues'}
        </Typography>
        {user?.role === 'citizen' && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/report')}
          >
            Report New Issue
          </Button>
        )}
      </Box>

      {issues.length === 0 ? (
        <Typography variant="h6" color="text.secondary" align="center" sx={{ mt: 4 }}>
          No issues found
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {issues.map((issue) => (
            <Grid item xs={12} sm={6} md={4} key={issue.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {issue.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {issue.description.substring(0, 100)}...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Location: {issue.location}
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Chip
                      label={issue.status.replace('_', ' ').toUpperCase()}
                      color={getStatusColor(issue.status)}
                      size="small"
                    />
                  </Box>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    startIcon={<Visibility />}
                    onClick={() => navigate(`/issues/${issue.id}`)}
                  >
                    View Details
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default Dashboard;

