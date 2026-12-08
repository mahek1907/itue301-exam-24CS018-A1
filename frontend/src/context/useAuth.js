import { useContext } from 'react';
import { AuthContext } from './contextStore';

export default function useAuth() {
  return useContext(AuthContext);
}
