import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { PlatformCredentials, PROCUREMENT_PLATFORMS } from '../types/platforms';

export class PlatformAuthService {
  private static instance: PlatformAuthService;
  
  public static getInstance(): PlatformAuthService {
    if (!PlatformAuthService.instance) {
      PlatformAuthService.instance = new PlatformAuthService();
    }
    return PlatformAuthService.instance;
  }

  // Store encrypted credentials in Firebase
  async saveCredentials(userId: string, credentials: Omit<PlatformCredentials, 'id'>): Promise<string> {
    try {
      if (!db) {
        // Demo mode - store in localStorage
        const demoId = `demo_${Date.now()}`;
        const encryptedCredentials = {
          id: demoId,
          ...credentials,
          password: credentials.password ? this.encryptPassword(credentials.password) : undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          userId
        };
        
        const existingCredentials = JSON.parse(localStorage.getItem('demoCredentials') || '[]');
        existingCredentials.push(encryptedCredentials);
        localStorage.setItem('demoCredentials', JSON.stringify(existingCredentials));
        return demoId;
      }

      // Production mode - use Firebase
      const encryptedCredentials = {
        ...credentials,
        password: credentials.password ? this.encryptPassword(credentials.password) : undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId
      };

      const docRef = await addDoc(collection(db, 'platformCredentials'), encryptedCredentials);
      return docRef.id;
    } catch (error) {
      console.error('Error saving credentials:', error);
      throw new Error('Failed to save platform credentials');
    }
  }

  async getCredentials(userId: string, platformId: string): Promise<PlatformCredentials | null> {
    try {
      if (!db) {
        // Demo mode - get from localStorage
        const existingCredentials = JSON.parse(localStorage.getItem('demoCredentials') || '[]');
        const credential = existingCredentials.find((c: any) => c.userId === userId && c.platformId === platformId);
        if (!credential) return null;
        
        return {
          ...credential,
          password: credential.password ? this.decryptPassword(credential.password) : undefined
        } as PlatformCredentials;
      }

      // Production mode - use Firebase
      const q = query(
        collection(db, 'platformCredentials'),
        where('userId', '==', userId),
        where('platformId', '==', platformId)
      );
      
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) return null;

      const doc = querySnapshot.docs[0];
      const data = doc.data();
      
      return {
        ...data,
        id: doc.id,
        password: data.password ? this.decryptPassword(data.password) : undefined
      } as PlatformCredentials;
    } catch (error) {
      console.error('Error fetching credentials:', error);
      return null;
    }
  }

  async getAllUserCredentials(userId: string): Promise<PlatformCredentials[]> {
    try {
      if (!db) {
        // Demo mode - get from localStorage
        const existingCredentials = JSON.parse(localStorage.getItem('demoCredentials') || '[]');
        return existingCredentials
          .filter((c: any) => c.userId === userId)
          .map((credential: any) => ({
            ...credential,
            password: credential.password ? this.decryptPassword(credential.password) : undefined
          } as PlatformCredentials));
      }

      // Production mode - use Firebase
      const q = query(
        collection(db, 'platformCredentials'),
        where('userId', '==', userId)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        password: doc.data().password ? this.decryptPassword(doc.data().password) : undefined
      } as PlatformCredentials));
    } catch (error) {
      console.error('Error fetching user credentials:', error);
      return [];
    }
  }

  async updateCredentials(credentialId: string, updates: Partial<PlatformCredentials>): Promise<void> {
    try {
      const credentialRef = doc(db, 'platformCredentials', credentialId);
      const updateData = {
        ...updates,
        password: updates.password ? this.encryptPassword(updates.password) : undefined,
        updatedAt: new Date().toISOString()
      };

      await updateDoc(credentialRef, updateData);
    } catch (error) {
      console.error('Error updating credentials:', error);
      throw new Error('Failed to update platform credentials');
    }
  }

  async deleteCredentials(credentialId: string): Promise<void> {
    try {
      const credentialRef = doc(db, 'platformCredentials', credentialId);
      await deleteDoc(credentialRef);
    } catch (error) {
      console.error('Error deleting credentials:', error);
      throw new Error('Failed to delete platform credentials');
    }
  }

  // Test platform connection
  async testConnection(platformId: string, credentials: PlatformCredentials): Promise<boolean> {
    try {
      const platform = PROCUREMENT_PLATFORMS.find(p => p.id === platformId);
      if (!platform) return false;

      switch (platform.id) {
        case 'sam-gov':
          return await this.testSamGovConnection(credentials);
        case 'emma':
          return await this.testEmmaConnection(credentials);
        case 'ccsd-bonfire':
        case 'md-courts-bonfire':
          return await this.testBonfireConnection(platform.baseUrl, credentials);
        case 'bidnet-direct':
          return await this.testBidNetConnection(credentials);
        case 'montgomery-county':
          return await this.testMontgomeryCountyConnection(credentials);
        default:
          return false;
      }
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  private async testSamGovConnection(credentials: PlatformCredentials): Promise<boolean> {
    try {
      const response = await fetch('https://api.sam.gov/opportunities/v2/search?limit=1', {
        headers: {
          'X-Api-Key': credentials.apiKey || '',
          'Content-Type': 'application/json'
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private async testEmmaConnection(credentials: PlatformCredentials): Promise<boolean> {
    // Emma would require session-based authentication
    // This is a placeholder for the actual implementation
    return credentials.username !== undefined && credentials.password !== undefined;
  }

  private async testBonfireConnection(baseUrl: string, credentials: PlatformCredentials): Promise<boolean> {
    // Bonfire platforms would require session-based authentication
    // This is a placeholder for the actual implementation
    return credentials.username !== undefined && credentials.password !== undefined;
  }

  private async testBidNetConnection(credentials: PlatformCredentials): Promise<boolean> {
    // BidNet Direct connection test
    // This is a placeholder for the actual implementation
    return true; // BidNet doesn't require authentication for basic access
  }

  private async testMontgomeryCountyConnection(credentials: PlatformCredentials): Promise<boolean> {
    // Montgomery County connection test
    // This is a placeholder for the actual implementation
    return credentials.username !== undefined;
  }

  // Simple encryption/decryption (use proper encryption in production)
  private encryptPassword(password: string): string {
    // In production, use proper encryption like AES
    return btoa(password);
  }

  private decryptPassword(encryptedPassword: string): string {
    // In production, use proper decryption
    try {
      return atob(encryptedPassword);
    } catch {
      return '';
    }
  }

  // Get platform configuration
  getPlatform(platformId: string) {
    return PROCUREMENT_PLATFORMS.find(p => p.id === platformId);
  }

  getAllPlatforms() {
    return PROCUREMENT_PLATFORMS;
  }

  // Check if credentials are expired
  areCredentialsExpired(credentials: PlatformCredentials): boolean {
    if (!credentials.expiresAt) return false;
    return new Date(credentials.expiresAt) < new Date();
  }

  // Update last login time
  async updateLastLogin(credentialId: string): Promise<void> {
    try {
      const credentialRef = doc(db, 'platformCredentials', credentialId);
      await updateDoc(credentialRef, {
        lastLogin: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating last login:', error);
    }
  }
}
