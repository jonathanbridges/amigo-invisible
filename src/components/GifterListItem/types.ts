export interface Gifter {
  /**
   * The person's name
   */
  name: string;
  /**
   * People this person will not exchange gifts with. The same link is stored on both people.
   */
  bannedReceivers: string[];
}