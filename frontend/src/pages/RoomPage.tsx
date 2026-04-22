import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { storage } from '../utils/storage';
import { Room } from '../api/types';
import SuggestionForm from '../components/SuggestionForm';
import SuggestionList from '../components/SuggestionList';
import WinnerCard from '../components/WinnerCard';
import SpinAnimation from '../components/SpinAnimation';

export default function RoomPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [resetting, setResetting] = useState(false);

  const displayName = storage.getDisplayName();
  const isHost = code ? storage.isHost(code) : false;

  const fetchRoom = useCallback(async () => {
    if (!code) return;

    try {
      const data = await api.getRoom(code);
      setRoom(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load room');
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    if (!displayName) {
      navigate('/');
      return;
    }

    fetchRoom();

    // Poll every 2 seconds
    const interval = setInterval(fetchRoom, 2000);
    return () => clearInterval(interval);
  }, [displayName, navigate, fetchRoom]);

  const handleSpin = async () => {
    if (!code || !isHost) return;

    const hostKey = storage.getHostKey(code);
    if (!hostKey) return;

    setSpinning(true);
    setError('');

    try {
      // Show animation for 1.5 seconds before making the actual API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await api.spin(code, hostKey);
      await fetchRoom();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to spin');
    } finally {
      setSpinning(false);
    }
  };

  const handleReset = async () => {
    if (!code || !isHost) return;

    const hostKey = storage.getHostKey(code);
    if (!hostKey) return;

    setResetting(true);
    setError('');

    try {
      await api.reset(code, hostKey);
      await fetchRoom();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset');
    } finally {
      setResetting(false);
    }
  };

  const copyRoomCode = () => {
    if (code) {
      navigator.clipboard.writeText(code);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center">
        <div className="text-white text-xl">Loading room...</div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Room not found</h2>
          <p className="text-gray-600 mb-6">{error || 'This room does not exist'}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700 transition-colors"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  const isPicked = room.status === 'picked';
  const userSuggestion = room.suggestions.find(
    (s) => s.userName === displayName
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Tonight</h1>
              <p className="text-gray-600">
                {isPicked ? '🎉 We have a winner!' : '✨ Make your suggestion'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">Room code</p>
              <button
                onClick={copyRoomCode}
                className="text-2xl font-bold text-purple-600 hover:text-purple-700 transition-colors"
                title="Click to copy"
              >
                {code}
              </button>
            </div>
          </div>

          {isHost && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
              <p className="text-yellow-800 text-sm font-medium">
                👑 You are the host
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-6">
            {error}
          </div>
        )}

        {/* Main content */}
        {spinning ? (
          <SpinAnimation suggestions={room.suggestions} />
        ) : isPicked && room.pickedSuggestion ? (
          <>
            <WinnerCard suggestion={room.pickedSuggestion} roomCode={code!} />
            {isHost && (
              <div className="mt-6 text-center">
                <button
                  onClick={handleReset}
                  disabled={resetting}
                  className="bg-white text-purple-600 font-semibold px-8 py-3 rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50"
                >
                  {resetting ? 'Resetting...' : '🔄 Reset & Spin Again'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Left: Suggestion form */}
            <div className="bg-white rounded-3xl shadow-xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                {userSuggestion ? 'Your suggestion' : 'Add your suggestion'}
              </h2>
              <SuggestionForm
                roomCode={code!}
                userName={displayName!}
                existingSuggestion={userSuggestion}
                onSuccess={fetchRoom}
              />
            </div>

            {/* Right: Suggestions list + spin */}
            <div className="bg-white rounded-3xl shadow-xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                All suggestions ({room.suggestions.length})
              </h2>
              <SuggestionList suggestions={room.suggestions} />

              {isHost && room.suggestions.length > 0 && (
                <button
                  onClick={handleSpin}
                  disabled={spinning}
                  className="w-full mt-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 disabled:opacity-50"
                >
                  {spinning ? 'Spinning...' : '🎰 Spin to Pick!'}
                </button>
              )}

              {isHost && room.suggestions.length === 0 && (
                <div className="mt-6 text-center text-gray-500 text-sm">
                  Waiting for suggestions...
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
