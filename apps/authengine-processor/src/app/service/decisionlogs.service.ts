import { Inject, Injectable } from '@nestjs/common';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { PutCommand, GetCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
@Injectable()
export class DecisionlogsService {
    private readonly ddbClient: DynamoDBDocumentClient;

    constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {
        const client = new DynamoDBClient({ region: 'us-east-1' });
        this.ddbClient = DynamoDBDocumentClient.from(client);
    }

    async putItem(tableName: string, item: Record<string, any>) {
        const command = new PutCommand({
            TableName: tableName,
            Item: item,
        });
        try {
            return this.ddbClient.send(command);
        } catch (error) {
            console.error('Error putting item:', error);
            throw error;
        }
    }

    async getItem(tableName: string, key: Record<string, any>) {
       /* const cachedItem = await this.cacheManager.get(`item_${key.id}`);
        if (cachedItem) {
            return cachedItem;
        } */
        const command = new GetCommand({
            TableName: tableName,
            Key: key,
        });
        try {
            const retData = await this.ddbClient.send(command);
           /* if (retData.Item) {
                await this.cacheManager.set(`item_${key.id}`, retData.Item, 300);
            } */
            return retData;
        } catch (error) {
            console.error('Error getting item:', error);
            throw error;
        }
    }
}
