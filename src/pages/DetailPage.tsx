/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  CardContent,
  CardMedia,
  Typography,
  CircularProgress,
  Paper,
  IconButton,
  Grid,
  ThemeProvider,
  createTheme,
  CssBaseline,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

interface AnimeDetail {
  title: string;
  title_english?: string | null;
  synopsis: string;
  images?: {
    jpg: {
      large_image_url: string;
    };
  };
  episodes?: number;
  score?: number;
  year?: number;
  genres?: { name: string }[];
}

const DetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const darkMode = location.state?.darkMode ?? false;
  const [detail, setDetail] = useState<AnimeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#6c5ce7' },
      background: {
        default: darkMode ? '#121212' : '#f8f9fa',
        paper: darkMode ? '#1e1e1e' : '#ffffff',
      },
    },
    shape: { borderRadius: 16 },
  });

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await axios.get(`https://api.jikan.moe/v4/anime/${id}/full`);
        setDetail(response.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load details');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
          <CircularProgress />
        </Box>
      </ThemeProvider>
    );
  }

  if (error || !detail) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
          <Typography color="error">{error || 'No details found'}</Typography>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: 'background.default',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pt: { xs: 6, sm: 8 },
          px: { xs: 2, sm: 3 },
          pb: { xs: 8, sm: 10 },
        }}
      >
        <Paper
          elevation={12}
          sx={{
            width: '100%',
            maxWidth: { xs: '100%', sm: 800, md: 1000 },
            borderRadius: 2,
            overflow: 'visible',
            backdropFilter: 'blur(16px)',
            bgcolor: 'background.paper',
            dark: { bgcolor: 'background.paper' },
            p: { xs: 3, sm: 4 },
            position: 'relative',
            mb: 6,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 'auto',
          }}
        >
          <IconButton
            onClick={() => navigate('/', { state: { darkMode } })}
            sx={{
              position: 'absolute',
              m: 1,
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'action.hover' },
              zIndex: 1,
            }}
          >
            <ArrowBackIcon />
          </IconButton>

          {detail.images?.jpg?.large_image_url && (
            <Box sx={{ borderRadius: 2, overflow: 'hidden', mb: 3 }}>
              <CardMedia
                component="img"
                image={detail.images.jpg.large_image_url}
                alt={detail.title}
                sx={{
                  width: '100%',
                  height: { xs: 200, sm: 300, md: 400 },
                  objectFit: 'cover',
                }}
              />
            </Box>
          )}

          <CardContent sx={{ p: 0, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography
                variant="h4"
                gutterBottom
                sx={{ fontSize: { xs: '1.8rem', sm: '2.2rem' }, fontWeight: 600, lineHeight: 1.2 }}
              >
                {detail.title}
              </Typography>
              {detail.title_english && (
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                  {detail.title_english}
                </Typography>
              )}
            </Box>

            <Box>
              <Typography
                variant="body1"
                sx={{ mb: 3, lineHeight: 1.7, color: 'text.primary', whiteSpace: 'pre-wrap' }}
              >
                {detail.synopsis || 'No synopsis available.'}
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {detail.year && (
                <Grid size={{ xs: 6, sm: 4 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Year
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {detail.year}
                  </Typography>
                </Grid>
              )}
              {detail.episodes && (
                <Grid size={{ xs: 6, sm: 4 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Episodes
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {detail.episodes}
                  </Typography>
                </Grid>
              )}
              {detail.score && (
                <Grid size={{ xs: 6, sm: 4 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Score
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {detail.score}/10
                  </Typography>
                </Grid>
              )}
              {detail.genres && detail.genres.length > 0 && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Genres
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {detail.genres.map((g) => g.name).join(', ')}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Paper>
      </Box>
    </ThemeProvider>
  );
};

export default DetailPage;