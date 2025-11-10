/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import type { AppDispatch, RootState } from '../store/store';
import { searchAnime, setQuery } from '../store/animeSlice';
import { debounce } from 'lodash';
import {
  TextField,
  Grid,
  Pagination,
  Typography,
  Box,
  Card,
  CardContent,
  CardMedia,
  Skeleton,
  IconButton,
  Paper,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Container,
} from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';

const SearchPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { query, results, page, totalPages, loading, error } = useSelector(
    (state: RootState) => state.anime
  );

  const [inputValue, setInputValue] = useState(query);
  const [darkMode, setDarkMode] = useState(true);
  const abortControllerRef = useRef<AbortController | null>(null);


  useEffect(() => {
    if (location.state?.darkMode !== undefined) {
      setDarkMode(location.state.darkMode);
    }
  }, [location.state?.darkMode]);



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
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': { transform: 'translateY(-6px)', boxShadow: 8 },
          },
        },
      },
    },
  });


  const debouncedSearch = debounce((newQuery: string) => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    dispatch(setQuery(newQuery));

    if (newQuery.trim().length >= 3) {
      dispatch(
        searchAnime({
          query: newQuery,
          page: 1,
          signal: abortControllerRef.current.signal,
        })
      );
    } else {
      dispatch(setQuery(''));
    }
  }, 500);

  useEffect(() => {
    return () => debouncedSearch.cancel();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    debouncedSearch(val);
  };

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    dispatch(searchAnime({ query, page: value }));
  };


  const handleCardClick = (animeId: number) => {
    navigate(`/anime/${animeId}`, { state: { darkMode } });
  };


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
          justifyContent: 'flex-start',
          pt: { xs: 8, sm: 12 },
          px: 2,
        }}
      >
        <Container maxWidth="md" sx={{ width: '100%' }}>
          <Paper
            elevation={8}
            sx={{
              p: 3,
              borderRadius: 5,
              mb: 8,
              backdropFilter: 'blur(14px)',
              bgcolor: 'background.paper',
              dark: { bgcolor: 'background.paper' },
              maxWidth: 720,
              mx: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <TextField
              label="Search Anime"
              placeholder="e.g. Naruto, One Piece..."
              value={inputValue}
              onChange={handleInputChange}
              fullWidth
              autoFocus
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  bgcolor: 'background.paper',
                },
              }}
            />

            <IconButton
              onClick={() => setDarkMode(!darkMode)}
              size="large"
              color="inherit"
              sx={{
                bgcolor: 'background.paper',
                '&:hover': { bgcolor: 'action.hover' },
                borderRadius: 3,
                p: 1.5,
              }}
            >
              {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Paper>

          {loading && (
            <Grid container spacing={3} justifyContent="center">
              {[...Array(6)].map((_, i) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                  <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 4 }} />
                  <Skeleton width="85%" sx={{ mt: 1.5 }} />
                  <Skeleton width="65%" />
                </Grid>
              ))}
            </Grid>
          )}

          {error && (
            <Typography color="error" align="center" gutterBottom>
              {error}
            </Typography>
          )}

          {!loading && results.length === 0 && inputValue && (
            <Box textAlign="center" mt={8}>
              <Typography variant="h5" color="text.secondary" gutterBottom>
                No results found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try a different keyword.
              </Typography>
            </Box>
          )}

          <Grid container spacing={3} justifyContent="center">
            {results.map((anime) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={anime.mal_id}>
                <Card
                  onClick={() => handleCardClick(anime.mal_id)}
                  sx={{
                    textDecoration: 'none',
                    cursor: 'pointer',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: 'background.paper',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.4)',
                    dark: { bgcolor: 'background.paper' },
                  }}
                >
                  {anime.images?.jpg?.image_url ? (
                    <CardMedia
                      component="img"
                      image={anime.images.jpg.image_url}
                      alt={anime.title}
                      sx={{ height: 210, objectFit: 'cover' }}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: 210,
                        bgcolor: 'grey.300',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography variant="caption">No image</Typography>
                    </Box>
                  )}
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" noWrap title={anime.title}>
                      {anime.title}
                    </Typography>
                    {anime.title_english && (
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {anime.title_english}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {results.length > 0 && totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, pb: 4 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default SearchPage;